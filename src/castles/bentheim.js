import {surveyed} from './survey.js'
import {askew,axes,faces,wings} from './wings.js'
import {carpenter,F,spot} from './timber.js'
import {arc,ASHLAR,DARK,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,TURF,within,WOOD} from './kit.js'

// Drawn by hand after 30 photographs from the ground and the air; plan and heights after the surface model of Lower Saxony. Places are metres to the east and south;
// heights are metres over 80: the court lies at 10.7, the market place at the foot of the rock at 0.
const WALL='#bdb29b',OLD='#c6b18b',GREY='#b7b1a3',FINE='#cdc1a6',TRIM='#cfc5ad',ROOF='#5f5c5b',BLUE='#596472',TILE='#c0623c',LEAD='#8d969b',WHITE='#eceae3',GREEN='#6f9a48',GRAVEL='#cdbd9f',COURT=10.7
const L=askew(1,0),{W,box}=axes(L)
/** The long house on the south side, the keep, the house with the red roof and the lower gate stand at angles of their own. */
const LONG=axes(L,[10.6,28],[-.077,-.997]),KEEP=axes(L,[31.6,21.4],[-.235,.972]),RED=axes(L,[-51.7,-9.9],[.27,.963]),GATE=axes(L,[102.7,14.5],[-.05,.999])
const ROUND=[-49.8,48]

function more(k,ground,p){
  const m=carpenter(k,{stone:WALL,trim:TRIM,roof:ROOF,bar:WHITE}),{loose,block,arch,balustrade,quoins}=m
  const {item,solid,wall,plane,tube,ridge,bell,vane,smoke,band,win,pair,crenel,tracery,niche,gate,stepped,dormer}=wings(k,m,L,{wall:WALL,trim:TRIM,fine:FINE,tile:ROOF,slate:ROOF,copper:'#83a596',casement:WHITE,door:'#3d4a44',chimney:'#a8968a'})
  const flat=(ring,y,ink,kind)=>k.using({ink,kind},()=>{let a=0;ring.forEach((q,i)=>{const e=ring[(i+1)%ring.length];a+=q[0]*e[1]-e[0]*q[1]});k.lid(a>0?ring:[...ring].reverse(),y)})
  /** A wall along places, y0 to y1; inside: a place on its inner side, for the breastwork on the outer edge. */
  const curtain=(list,y0,y1,{thick=1.8,ink=OLD,inside,crown=true,low=false}={})=>{for(let i=1;i<list.length;i++){let f=F(list[i-1],list[i]);const c=f.at(f.long/2);if(f.n[0]*(c[0]-inside[0])+f.n[1]*(c[1]-inside[1])<0)f=F(list[i],list[i-1]);const piece=(u0,u1,o0,o1,a,b)=>k.solid([f.at(u0,o1),f.at(u1,o1),f.at(u1,o0),f.at(u0,o0)],a,b)
      k.using({ink,kind:RUBBLE},()=>{piece(-.25,f.long+.25,0,-thick,y0,y1);if(crown||low)piece(-.1,f.long+.1,0,-.5,y1,y1+(crown?.6:.8));if(crown){const n=Math.round(f.long/2.1);for(let j=0;j<n;j++)piece(j*f.long/n+.4,j*f.long/n+1.7,0,-.5,y1+.6,y1+1.2)}})
      loose(TRIM,PLAIN,()=>{piece(-.1,f.long+.1,.08,-thick-.06,y1-.1,y1+.02);if(crown||low)piece(-.1,f.long+.1,.05,-.55,y1+(crown?.6:.8),y1+(crown?.66:.9))})}}
  /** Loopholes and small openings in thick walls. */
  const hole=(f,c,y,w=.35,h=1.1)=>[f.at(c),y,'rect',w,h,.7,'dark']

  item(['Kronenburg','Kronenburg'],['The living quarters of the counts at the west end. An old core was rebuilt in Gothic revival style from 1883 to 1914: stepped gables, traceried windows, a hall over an arcade.','Die Wohnburg der Grafen am Westende. Ein alter Kern, von 1883 bis 1914 neugotisch umgebaut: Staffelgiebel, Maßwerkfenster, ein Saal über einem Laubengang.'],palace)
  item(['Old wing with the red roof','Alter Flügel mit rotem Dach'],['Plain walls with small windows: this side of the Kronenburg kept its older look.','Schlichte Mauern mit kleinen Fenstern: Diese Seite der Kronenburg behielt ihr älteres Aussehen.'],old)
  item(['Curved gallery','Gebogener Verbindungsgang'],['A passage of the late 19th century leads in a quarter circle from the Kronenburg to the houses in the south.','Ein Gang aus dem späten 19. Jahrhundert führt im Viertelkreis von der Kronenburg zu den Häusern im Süden.'],gallery)
  item(['Round battery tower','Batterieturm'],['Built for guns around 1500 at the corner above the market place, about 19 metres wide.','Um 1500 für Geschütze gebaut, an der Ecke über dem Markt, etwa 19 Meter breit.'],battery)
  item(['Stables','Marstall'],['The long house of 1774 on the south side, two storeys with a low one between them, green shutters.','Das lange Haus von 1774 an der Südseite, zwei Geschosse mit einem niedrigen dazwischen, grüne Läden.'],stables)
  item(['Powder tower','Pulverturm'],['The keep: 14 metres square and about 25 metres above the court, with walls up to 5.5 metres thick and turrets on its corners.','Der Bergfried: 14 mal 14 Meter und etwa 25 Meter über dem Hof, mit bis zu 5,5 Meter dicken Mauern und Türmchen an den Ecken.'],keep)
  item(['Church of Saint Catherine','Katharinenkirche'],['The castle chapel with its tower. The steep roof carries four small turrets on its corners.','Die Burgkapelle mit ihrem Turm. Das steile Dach trägt vier Türmchen an den Ecken.'],church)
  item(['Upper gate','Oberes Tor'],['The way into the inner castle leads through this tower beside the church.','Der Weg in die Kernburg führt durch diesen Turm neben der Kirche.'],upper)
  item(['Ring walls','Ringmauern'],['Sandstone walls around the whole crest of the rock. In the east a second, lower wall stands before the first.','Sandsteinmauern um den ganzen Rücken des Felsens. Im Osten steht eine zweite, niedrigere Mauer vor der ersten.'],ring)
  item(['Lower gate','Unteres Tor'],['The outer gate: a round arch in rough stone, above it a baroque storey with the arms of the counts.','Das äußere Tor: ein Rundbogen in rauem Stein, darüber ein barockes Geschoss mit dem Wappen der Grafen.'],lower)
  item(['Court','Burghof'],null,yard)

  function palace(){
    // The hall over the arcade, its great gable towards the court.
    const [a,b,c,d]=[-70.2,-43.3,8.7,20.2],e=W('e',c,d,b),h=e.long/2,at=[h-3.55,h,h+3.55]
    wall(e,9.5,22.6,[...at.map(u=>[e.at(u),COURT-.2,'pointed',2.7,3.5,3.4,'dark']),...tracery(e,h-2.45,16.1,2.3,4.6),...tracery(e,h+2.45,16.1,2.3,4.6)]);for(const u of at)niche(e,u,COURT-.2,3,3.75);for(const s of [-1,1])niche(e,h+s*2.45,15.9,2.8,5.2,FINE)
    band(e,14.9,{h:.24,o:.16});band(e,15.7,{h:.16,o:.1});band(e,22.4,{h:.26,o:.2});quoins(e,0,9.5,22.3,{ink:FINE,h:.5});quoins(e,e.long,9.5,22.3,{ink:FINE,h:.5})
    stepped(e,24.3,34.2,5,{narrow:1.05,y0:22.6,ops:[...tracery(e,h-1.7,23.2,1.25,2.5),...tracery(e,h+1.7,23.2,1.25,2.5)]});band(e,26.6,{a:1,b:e.long-1,h:.18,o:.1})
    loose(FINE,PLAIN,()=>{const rim=(u,y,r,w)=>{for(let i=0;i<16;i++){const t=i*.3927,q=t+.3927;k.beam(spot(e,u+Math.cos(t)*r,.08,y+Math.sin(t)*r),spot(e,u+Math.cos(q)*r,.08,y+Math.sin(q)*r),w,w)}};rim(h,28.6,1.25,.24);rim(h,28.6,.6,.14);for(let i=0;i<8;i++)k.beam(spot(e,h+Math.cos(i*.785)*.6,.06,28.6+Math.sin(i*.785)*.6),spot(e,h+Math.cos(i*.785)*1.2,.06,28.6+Math.sin(i*.785)*1.2),.1,.1);for(const s of [-1,1])rim(h+s*4.3,24.2,.5,.16)
      // The open top: two posts and a trefoil.
      for(const s of [-1,1]){block(e,h+s*.95-.22,h+s*.95+.22,34.1,36.7,.05,-.6);block(e,h+s*.95-.32,h+s*.95+.32,36.7,36.95,.15,-.7);block(e,h+s*.95-.26,h+s*.95+.26,36.95,37.2,.1,-.65)}rim(h,35.1,.6,.26);block(e,h-.9,h+.9,35.7,36,.02,-.55)})
    const knob=(f,u,y)=>{const [x,z]=f.at(u,-.25);loose(FINE,PLAIN,()=>{k.cone(x,z,.24,.2,y,y+.9,6);k.cone(x,z,.34,.05,y+.9,y+1.6,6)})}
    for(const s of [-1,1])for(const [u,y] of [[5.4,25.5],[3.7,29.1]])knob(e,h+s*u,y)
    // The west gable high above the wood.
    const w=W('w',c,d,a),g=[h-3.5,h,h+3.5];wall(w,-3,22.6,[...g.flatMap(u=>[...tracery(w,u,13,1.7,2.9),...tracery(w,u,17.2,1.7,2.9),...pair(w,[u],10.2,1.2,{w:.5})]),...pair(w,[g[0],g[2]],20.9,1.2,{w:.5})]);band(w,16.3,{h:.16});band(w,22.4,{h:.22,o:.14});stepped(w,24.2,34.2,6,{narrow:.8,y0:22.6,ops:[...pair(w,[h-2,h+2],23.4,1.5,{w:.55,kind:'pointed'}),...pair(w,[h],27.4,1.7,{w:.55,kind:'pointed'})]});loose(FINE,ASHLAR,()=>{for(const u of [.4,w.long-.4])block(w,u-.5,u+.5,-3,17,.6,-.1,1.1)});for(const s of [-1,1])for(const [u,y] of [[5.4,25.4],[3.5,29.4]])knob(w,h+s*u,y)
    const s=W('s',a,b,d),q=s.of;wall(s,5,24.6,[...pair(s,[-66,-62.4,-58.8].map(q),12,2,{w:.7}),...pair(s,[-66,-62.4,-58.8].map(q),16.2,2.1,{w:.7}),...pair(s,[-66,-62.4,-58.8,-54,-47.4].map(q),20.6,1.7,{w:.62}),...pair(s,[-46.6].map(q),12.2,1.6,{w:.6}),...pair(s,[-46.6].map(q),16.6,2,{w:.6})]);band(s,24.3,{h:.3,o:.24,ink:LEAD});band(s,15.4,{h:.14})
    const n=W('n',-54.5,b,c),t=n.of;wall(n,9.5,24.6,[...tracery(n,t(-50.8),16.2,1.9,4),...tracery(n,t(-46.4),16.2,1.9,4),...pair(n,[t(-50.8)],12,1.8,{w:.6,kind:'pointed'}),[n.at(t(-46.4)),COURT-.2,'pointed',2.7,3.5,2.6,'dark']]);niche(n,t(-46.4),COURT-.2,3,3.75);band(n,15,{h:.2,o:.12});band(n,24.3,{h:.3,o:.24})
    const z=14.45,top=32.4;plane([[a+.5,c-.5,24.4],[b-.5,c-.5,24.4],[b-.5,z,top],[a+.5,z,top]]);plane([[a+.5,d+.5,24.3],[b-.5,d+.5,24.3],[b-.5,z,top],[a+.5,z,top]]);ridge([a+.5,z],[b-.5,z],top)
    // A stone dormer with its own stepped gable on the south side.
    {const f=s.part(q(-57.8),q(-54.4),-.6);stepped(f,28.2,31,2,{narrow:.5,y0:24.6,ops:tracery(f,1.7,25.3,1.5,2.5)});for(const e of [-1,1])plane([[-56.1+e*1.7,d-.7,27.9],[-56.1+e*1.7,17.4,27.9],[-56.1,15.6,30.2],[-56.1,d-.7,30.2]])}
    smoke(-61.4,14.4,32,{h:2.2,w:1,turn:45});smoke(-53.2,14.4,32,{h:1.8,w:.9,turn:45});solid(FINE,ASHLAR,box(-70.8,-69.6,7.7,9),3,29.6);loose(FINE,PLAIN,()=>k.cone(-70.2,8.35,.8,.05,29.6,31.4,4))
    // The wing to the north with the balcony of the court.
    const f=W('e',-4.6,c,-54.5),r=f.of,list=[-.6,2.9,6.4];wall(f,9.5,24.6,[...list.flatMap(v=>[...tracery(f,r(v),11.7,1.35,2.7),...win(f,r(v),17.4,2.5,{n:2,w:.66,cross:false})])]);loose(FINE,PLAIN,()=>{block(f,0,f.long,16.3,16.75,1.9);for(let i=0;i<=4;i++){const u=.5+i*(f.long-1)/4;for(let j=0;j<4;j++)block(f,u-.2,u+.2,14.5+j*.45,14.95+j*.45,.45*(j+1)*.9)}
      for(const v of list){const u=r(v);for(const e of [-1,1])k.beam(spot(f,u+e*1.7,.12,20.7),spot(f,u,.12,23.4),.24,.2);block(f,u-1.75,u+1.75,20.4,20.65,.14)}});for(let i=0;i<4;i++)niche(f,.5+(i+.5)*(f.long-1)/4,12.6,(f.long-1)/4-.5,3.4,FINE)
    balustrade(f,.1,f.long-.1,16.75,{h:.95,every:3.2,step:.34,out:1.55,ink:FINE});band(f,24.3,{h:.3,o:.24});for(const v of [-1.4,2.9,7.2])dormer(f,r(v),26,1.2,{slope:1.14,w:1.35,h:1.6})
    const o=W('w',-7,c,-70.4),y=o.of;wall(o,-3,24,[...tracery(o,y(2.2),13.6,3.4,5.6,{n:3}),...pair(o,[y(-3.6)],9.6,1.4,{w:.5}),...pair(o,[y(2.2)],9.4,1.4,{w:.5}),...tracery(o,y(6.6),13.8,1.6,3),...pair(o,[y(6.6)],18.4,1.6,{w:.55})]);band(o,23.7,{h:.32,o:.24});loose(FINE,ASHLAR,()=>{for(const v of [-6.6,-.9,5])block(o,y(v)-.45,y(v)+.45,-3,17,.6,-.1,1.2)})
    loose(FINE,PLAIN,()=>{block(o,y(2.2)-2.1,y(2.2)+2.1,12.9,13.2,1.1);for(const e of [-1.5,1.5])block(o,y(2.2)+e-.25,y(2.2)+e+.25,12,12.9,.7)});balustrade(o,y(2.2)-2,y(2.2)+2,13.2,{h:.8,every:1.9,step:.3,out:.85,ink:FINE})
    {const Q=[-70.4,-3.6],R=arc(...Q,1.75,22.5,382.5,8);loose(FINE,PLAIN,()=>k.cone(...Q,.3,1.75,10.2,12.4,8));for(const g of faces(R))if(g.at(g.long/2)[0]<-70.5)wall(g,12.4,19.2,[...win(g,g.long/2,13.7,1.7,{n:1,w:.7,kind:'pointed',lead:false}),...win(g,g.long/2,16.5,1.6,{n:1,w:.7,lead:false})],FINE);loose(TRIM,PLAIN,()=>{for(const v of [13.1,15.9,19])k.cone(...Q,1.95,1.95,v,v+.2,8)});bell(Q,[[2.1,19.2],[.9,21],[.05,23]],LEAD,8)}
    for(const v of [-3.8,.6])dormer(o,y(v),25.4,1.2,{slope:.9,w:1.3,h:1.5});{const f=o.part(y(5.8)-1.6,y(5.8)+1.6,-.5);stepped(f,26.6,29.4,2,{narrow:.45,y0:24,ops:pair(f,[1.6],24.8,1.5,{w:.5})});for(const e of [-1,1])plane([[-69.9,5.8+e*1.6,26.3],[-67.6,5.8+e*1.6,26.3],[-65.6,5.8,28.6],[-69.9,5.8,28.6]])}
    const i=W('n',-70.4,-54.5,-7),u=i.of(-61.3);wall(i,-2,[[0,-2],[i.long,-2],[i.long,24],[u,32.4],[0,24.6]],[...pair(i,[3.4,9.6].map(v=>i.long-v),13,2,{w:.7}),...pair(i,[3.4,9.6].map(v=>i.long-v),18,2,{w:.7}),...pair(i,[u],25,1.6,{w:.55})])
    plane([[-70.9,-7.2,23.8],[-70.9,8,23.8],[-61.3,z,top],[-61.3,-7.2,top]]);plane([[-54,-7.2,24.5],[-54,z,24.5],[-61.3,z,top],[-61.3,-7.2,top]]);ridge([-61.3,-7.2],[-61.3,z],top);smoke(-66.6,-6.4,27.6,{h:5,w:1.1,turn:45});smoke(-58.6,-6.5,29.6,{h:3,w:1,turn:45});smoke(-61.3,6.4,32,{h:1.9,w:.9,turn:45})
  }

  function old(){
    const {P,W:S}=RED,[a,b]=[5.4,6.6],e=S('e',-b,b,a),w=S('w',-b,b,-a),s=S('s',-a,a,b),n=S('n',-a,a,-b),gable=f=>[[0,3],[f.long,3],[f.long,22.6],[f.long/2,32],[0,22.6]]
    wall(e,3,gable(e),[...win(e,b+2,26.2,1.7,{n:2,w:.55}),...win(e,b-2.2,26.2,1.7,{n:2,w:.55}),[e.at(b),29.4,'rect',.5,.9,.4,'dark'],...win(e,b-3.4,21.6,1.8,{n:1,w:.8}),...win(e,b-3.4,17.8,1.8,{n:1,w:.8}),...win(e,b-3.4,14.2,1.5,{n:1,w:.7}),...win(e,b+3.6,19,1.5,{n:1,w:.7}),[e.at(b-3.9),11.7,'round',1.3,1.3,.5,'dark']]);wall(w,3,gable(w),[...win(w,b+2,25.6,1.4,{n:1,w:.6}),...win(w,b-2,25.6,1.4,{n:1,w:.6})])
    wall(s,3,22.6,[...win(s,a+2.6,17.4,2.4,{n:1,w:1.05}),...win(s,a+2.9,21,.8,{n:1,w:.6}),[s.at(a+3),COURT-.1,'round',2.5,3.2,.8,'door'],[s.at(a+.4),COURT-.1,'rect',.9,2,.5,'door'],...win(s,a+.6,14.8,.9,{n:1,w:.6})]);arch(s,a+3,COURT-.1,12.65,1.25,.34,.08,10);wall(n,-1,22.6,[...pair(n,[2.6,a,8.2],18,1.7,{n:1,w:.8}),...pair(n,[2.6,8.2],14,1.7,{n:1,w:.8})]);for(const f of [s,n])band(f,22.3,{h:.24,o:.14})
    loose(TRIM,PLAIN,()=>{for(const f of [e,w])for(const u of [0,f.long])k.beam(spot(f,u,-.2,22.7),spot(f,b,-.2,32.2),.6,.24)});for(const t of [-1,1])plane([[-a+.3,t*(b+.45),22.1],[a-.3,t*(b+.45),22.1],[a-.3,0,32],[-a+.3,0,32]],TILE,TILES,P);ridge([-a,0],[a,0],32.05,P,'#a5543a');{const [x,z]=P(a-.6,0);loose('#9c7a66',ASHLAR,()=>k.solid(arc(x,z,.85,60,420,4),30.6,34.2))}
  }

  function gallery(){
    const C=[[-49.4,20],[-49.5,24.6],[-48.9,28],[-47.6,31.2],[-45.7,34],[-43.2,36.3]],B=[[-55.8,20],[-55.4,26],[-54.2,30.6],[-52,35.2],[-48.6,38.6]],face=(a,b,sign)=>{const f=F(a,b);return f.n[0]*sign>0?f:F(b,a)}
    for(let i=2;i<C.length;i++){const f=face(C[i-1],C[i],1),h=f.long/2;wall(f,9.5,21.2,[...tracery(f,h,16.2,1.7,3.2),...(i===4?[[f.at(h),COURT-.1,'pointed',2.3,3.3,3,'dark']]:pair(f,[h],12.2,1.5,{w:.6}))]);if(i===4)niche(f,h,COURT-.1,2.6,3.5);niche(f,h,16,2.1,3.7,FINE);band(f,15.2,{h:.2,o:.12});band(f,20.6,{h:.18,o:.1});crenel(f,21.2,{o:.2,merlon:.75,gap:.55,breast:.45,h:.45,thick:.4});loose(FINE,ASHLAR,()=>block(f,-.3,.3,9.5,20.4,.35,-.1,.5))}
    for(let i=1;i<B.length;i++){const f=face(B[i-1],B[i],-1),h=f.long/2;wall(f,9.5,21.3,[...pair(f,[h],16.8,1.8,{w:.6,kind:'pointed'}),...(i===3?[[f.at(h),COURT-.1,'rect',1.7,2.5,.5,'door']]:[])]);band(f,21,{h:.26,o:.14});loose(FINE,ASHLAR,()=>block(f,-.3,.3,9.5,19,.6,-.1,.5))}
    flat([...C,...[...B].reverse()],21.3,'#8d8762',PLAIN)
    const T=box(-56.2,-49.2,20,24.7);for(const f of faces(T)){if(f.n[1]<-.5)continue;const h=f.long/2;wall(f,9.5,22.6,f.n[0]>.5?[...tracery(f,h,16.2,1.6,3.2),...pair(f,[h],12.4,1.4,{w:.5})]:f.n[0]<-.5?pair(f,[h],16.6,1.9,{w:.6}):[]);band(f,15.2,{h:.2,o:.12});crenel(f,22.6,{o:.22,merlon:.7,gap:.5,breast:.4,h:.45,thick:.4})}flat(T,22.7,LEAD,PLAIN)
    const E=[[-55,20.8],[-50.3,20.8],[-50.3,24],[-55,24]],t=[-52.6,22.4,27.8];for(let i=0;i<4;i++)plane([[...E[i],23],[...E[(i+1)%4],23],t],ROOF);vane([t[0],t[1]],27.6,1.2)
  }

  function battery(){
    const n=36,R=arc(...ROUND,9.5,0,360,n),out=faces(R);out.forEach((f,i)=>{const h=f.long/2,[x,z]=f.at(h),free=!(x>-46&&z<41);wall(f,-5,23.6,[...(i%4===1&&free?win(f,h,21.4,1.5,{n:1,w:.95,cross:true,rail:.55}):[]),...(i%9===4&&free?[[f.at(h),12.6,'rect',.8,.55,.8,'dark']]:[]),...(i%12===7&&free?[[f.at(h),6.4,'rect',.7,.5,.8,'dark']]:[])],GREY)})
    k.using({ink:FINE,kind:ASHLAR},()=>k.corbels(R,19.6,{out:.4,high:.9,wide:.34,every:.95}));loose(TRIM,PLAIN,()=>{k.cone(...ROUND,9.95,9.95,20.4,20.7,n);k.cone(...ROUND,9.7,9.9,23.3,23.6,n)})
    bell(ROUND,[[10.35,23.45],[9.2,25.2],[.95,39.3]],'#686a6e',n);loose('#54575b',PLAIN,()=>{for(let i=0;i<18;i++){const a=i*.349;k.beam([ROUND[0]+Math.cos(a)*9.25,25.25,ROUND[1]+Math.sin(a)*9.25],[ROUND[0]+Math.cos(a)*1,39.35,ROUND[1]+Math.sin(a)*1],.1,.08)}});loose(FINE,PLAIN,()=>{k.cone(...ROUND,1.05,.95,39.1,39.6,12);k.cone(...ROUND,.7,.7,39.6,40.7,10);k.cone(...ROUND,.95,.2,40.7,41.3,10)})
    // The house between tower and stables, and the slim stair tower of 1612.
    const S=[[-43.6,37],[-34.2,34.5],[-33.2,45.8],[-41.4,46.6]];for(const f of faces(S)){const h=f.long/2;wall(f,3,22.6,f.n[1]<-.5?[...pair(f,[h-1,h+2.6],17.6,2,{w:.62}),...pair(f,[h+2.6],12.6,1.6,{w:.6})]:f.n[1]>.5?pair(f,[h-1.6,h+1.6],19.6,1.7,{w:.6}):[]);band(f,22.3,{h:.26,o:.16})}
    plane([[-44,36.6,22.6],[-33.8,34,22.6],[-34.6,40.6,27.4],[-41.6,41.4,27.4]]);plane([[-41.8,47,22.4],[-32.8,46.2,22.4],[-34.6,40.6,27.4],[-41.6,41.4,27.4]]);plane([[-44,36.6,22.6],[-41.8,47,22.4],[-41.6,41.4,27.4]]);plane([[-33.8,34,22.6],[-32.8,46.2,22.4],[-34.6,40.6,27.4]])
    const Q=[-38.6,35.2],o=arc(...Q,1.75,0,360,8);for(const [i,f] of faces(o).entries()){const h=f.long/2;wall(f,9.5,25.2,f.n[1]<.4?[...win(f,h,22.6,1.5,{n:1,w:.7,lead:false}),...win(f,h,13+i%4*1.6,1.3,{n:1,w:.55,lead:false})]:[]);band(f,21.8,{h:.16,o:.1});band(f,25,{h:.26,o:.24})}bell(Q,[[2.2,25.2],[1.4,26.4],[.05,32.4]],ROOF,8);vane(Q,32.3,1.5)
  }

  function stables(){
    const {P,W:S}=LONG,len=45.2,f=S('s',0,len,0),q=Array.from({length:14},(_,i)=>2.2+i*3.14),d=q[6]
    wall(f,9.5,22.9,[...pair(f,q.filter(u=>u!==d),12,2.1,{n:1,w:1.15,cross:true}),...pair(f,q,15.7,1.05,{n:1,w:1.05,cross:true,rail:0}),...pair(f,q,18.7,2.35,{n:1,w:1.15,cross:true}),[f.at(d),COURT,'round',1.35,2.9,.45,'door']],GREY);loose(FINE,PLAIN,()=>{arch(f,d,COURT,12.95,.68,.24,.1,8);block(f,d-1,d+1,13.9,14.15,.3);for(const s of [-1,1])k.beam(spot(f,d+s*1,.2,14.2),spot(f,d,.2,14.8),.2,.3)})
    loose('#33483f',WOOD,()=>{for(const u of q)for(const s of [-1,1])block(f,u+s*1.13-.3,u+s*1.13+.3,18.65,21.1,.1)});loose('#4a6156',WOOD,()=>{for(const u of q)for(const s of [-1,1])for(let i=0;i<9;i++)block(f,u+s*1.13-.23,u+s*1.13+.23,18.8+i*.25,18.92+i*.25,.13,.1)})
    band(f,22.5,{h:.45,o:.35,ink:WHITE});band(f,11.2,{h:.12,o:.08});quoins(f,0,9.5,22.4,{ink:FINE});quoins(f,len,9.5,22.4,{ink:FINE});loose('#6d7274',PLAIN,()=>{for(const u of [q[4]+1.57,q[9]+1.57]){const [x,z]=f.at(u,.14);k.cone(x,z,.09,.09,COURT,22.5,6)}})
    const n=S('n',0,len,-12.3);wall(n,12,22.2,pair(n,q.map(u=>len-u),18.8,2.2,{n:1,w:1.1,cross:true}),GREY);band(n,21.9,{h:.4,o:.3,ink:WHITE});for(const s of ['e','w']){const g=S(s,-12.3,0,s==='e'?len:0);wall(g,9.5,22.6,[...pair(g,[2.6,6.1,9.6],18.8,2.2,{n:1,w:1.1,cross:true}),...pair(g,[3,9],12.4,1.9,{n:1,w:1,cross:true})],GREY);band(g,22.3,{h:.4,o:.3,ink:WHITE})}
    const r=[[4.8,-6.8,28.8],[len-5.6,-6.8,28.8]],e=[[-.5,.55,22.8],[len+.5,.55,22.8],[len+.5,-12.8,22.1],[-.5,-12.8,22.1]];plane([e[0],e[1],r[1],r[0]],BLUE,SLATE,P);plane([e[3],e[2],r[1],r[0]],BLUE,SLATE,P);plane([e[0],e[3],r[0]],BLUE,SLATE,P);plane([e[1],e[2],r[1]],BLUE,SLATE,P);ridge([4.8,-6.8],[len-5.6,-6.8],28.8,P,'#4c5661');for(const u of [6.6,38.4])smoke(u,-6.8,28.4,{P,h:1.9,w:1,turn:41,ink:'#94574a'})
    loose('#a9b6bf',PLAIN,()=>{for(const u of [9,15.4,21.8,28.2,34.6])for(const [b,y] of [[-3.4,26.05],[-10.2,25.2]]){const [x,z]=P(u,b);k.beam([x-.3,y,z],[x+.3,y,z],.5,.14)}})
  }

  function keep(){
    const {P,W:S,box:B}=KEEP,side=(a,b)=>[S('s',-a,a,b),S('n',-a,a,-b),S('e',-b,b,a),S('w',-b,b,-a)]
    for(const f of side(7.55,7.35))wall(f,6,17.3,f.n[1]<-.5?[[f.at(4.6),11.2,'rect',.5,.9,.6,'dark']]:[],OLD);for(const f of side(7.55,7.35))band(f,17.2,{h:.16,o:.05,ink:OLD})
    for(const f of side(7.25,7.05)){const h=f.long/2,north=f.n[1]<-.5,east=f.n[0]>.5;wall(f,17.3,32.9,north?[hole(f,h,26.9,.62,1.6),hole(f,h+.1,20.2,.4,.9)]:east?[hole(f,h-1,27.2,.5,1.4)]:f.n[1]>.5?[[f.at(h+1.5),18,'round',1.1,2.2,.8,'door'],hole(f,h-1,26.6,.5,1.4)]:[hole(f,h+.6,26.4,.55,1.5)],GREY);crenel(f,32.6,{a:1.2,b:f.long-1.2,o:.4,merlon:.95,gap:.75,breast:.75,h:.8,thick:.5,ink:GREY})
      if(north)loose(FINE,PLAIN,()=>{block(f,h-.95,h+.95,22.6,22.75,.16);block(f,h-.95,h+.95,24.7,24.85,.18);block(f,h-.85,h+.85,22.75,24.7,.04);for(const s of [-1,1]){const [x,z]=f.at(h+s*.36,.1);k.cone(x,z,.2,.13,22.85,24,6);k.cone(x,z,.15,.12,24,24.35,6)}})}
    k.using({ink:'#a7a08f',kind:PAVING},()=>k.lid(B(-7.2,7.2,-7,7),33));const q=[[-4,-4],[4,-4],[4,4],[-4,4]];solid('#6b6a68',ASHLAR,B(-4,4,-4,4),33,33.7);for(let i=0;i<4;i++)plane([[...q[i],33.7],[...q[(i+1)%4],33.7],[0,0,35]],'#55595d',PLAIN,P)
    for(const [a,b] of [[-7.1,-6.9],[7.1,-6.9],[7.1,6.9],[-7.1,6.9]]){const c=P(a,b);loose(FINE,PLAIN,()=>{for(const [r0,r1,y] of [[.3,.8,30.7],[.95,1.3,31.3],[1.45,1.7,31.9]])k.cone(...c,r0,r1,y,y+.6,12)});for(const f of faces(arc(...c,1.7,0,360,8)))wall(f,32.5,35.4,[[f.at(f.long/2),33.9,'rect',.42,.8,.3,'dark']],GREY);loose(TRIM,PLAIN,()=>k.cone(...c,1.95,1.95,35.3,35.6,12));bell(c,[[1.95,35.6],[1.7,36.2],[1.1,36.8],[.3,37.1]],'#918b7c',12);loose(FINE,PLAIN,()=>{k.cone(...c,.16,.3,37,37.4,8);k.cone(...c,.3,.05,37.4,37.8,8)})}
    const [x,z]=P(0,0);m.flag(x,34.8,z,5.4,['#2b2b2b','#c23a32','#e0b63c'].reverse(),80)
    solid(OLD,RUBBLE,[[28,27.5],[37,30],[39.4,42.6],[26,41.4]],4,17.9,{top:[GRAVEL,PAVING]});solid(OLD,RUBBLE,[[11.5,28.6],[27.5,28],[26,41.4],[11.5,41.6]],4,14.1,{top:[GREEN,TURF]});crenel(W('n',12,27,28.3),14.1,{o:.02,hang:false,merlon:1,gap:.7,ink:OLD})
  }

  function church(){
    // Nave with its red roof over the north wall.
    const s=W('s',46,60.2,-26.6),n=W('n',42.8,60.2,-39.4);wall(s,8,18,[...tracery(s,5,12.2,1.5,3.6),...tracery(s,10.4,12.2,1.5,3.6)],OLD,RUBBLE);wall(n,-2,17.6,[...tracery(n,4.4,10.4,1.5,4),...tracery(n,9,10.4,1.5,4),...tracery(n,13.4,10.4,1.5,4)],OLD,RUBBLE);loose(OLD,ASHLAR,()=>{for(const u of [2.2,6.7,11.2,16.6])block(n,u-.5,u+.5,-2,14.6,1,-.1,1.4)})
    const w=F([46,-26.6],[42.8,-39.4]),g=w.n[0]<0?w:F([42.8,-39.4],[46,-26.6]),h=g.long/2;wall(g,6,[[0,6],[g.long,6],[g.long,17.8],[h,25.1],[0,17.8]],[...win(g,h,20.6,1.4,{n:1,w:.7}),[g.at(h+2),COURT+2,'pointed',1.4,2.6,.5,'door']],OLD,RUBBLE);loose(TRIM,PLAIN,()=>{for(const u of [0,g.long])k.beam(spot(g,u,-.2,17.9),spot(g,h,-.2,25.3),.55,.22)})
    plane([[45.8,-26.1,17.7],[60.2,-26.1,17.7],[60.2,-33,25.2],[44.5,-33,25.2]],'#d2693b',TILES);plane([[42.6,-39.9,17.4],[60.2,-39.9,17.4],[60.2,-33,25.2],[44.5,-33,25.2]],'#a8502f',TILES);ridge([44.4,-33],[60.2,-33],25.25,L,'#b25a38')
    // The tower.
    const c=[65.3,-32.5],[a,b]=[5.1,5.3];for(const [t,p0,p1,q] of [['s',c[0]-a,c[0]+a,c[1]+b],['n',c[0]-a,c[0]+a,c[1]-b],['e',c[1]-b,c[1]+b,c[0]+a],['w',c[1]-b,c[1]+b,c[0]-a]]){const f=W(t,p0,p1,q),m_=f.long/2,east=t==='e';wall(f,t==='w'?14:2,24.2,t==='w'?[]:[...(east?[[f.at(m_),11.4,'round',1.9,4.6,.7,'pane']]:t==='s'?[hole(f,m_,12,.4,1.4)]:[]),...(t==='w'?[]:[hole(f,m_+1.2,17.4,.35,1)])],'#cbb38c',ASHLAR);quoins(f,0,2,24,{ink:FINE,h:.55});quoins(f,f.long,2,24,{ink:FINE,h:.55});band(f,24,{h:.3,o:.3,ink:'#5a4a40'})
      if(east){loose(FINE,PLAIN,()=>{arch(f,m_,11.4,15.05,1,.4,.12,12)});loose('#4d4e4c',IRON,()=>{for(let i=1;i<4;i++)block(f,m_-.95+i*.475-.03,m_-.95+i*.475+.03,11.4,15.8,-.4,-.48);for(let i=1;i<7;i++)block(f,m_-.95,m_+.95,11.4+i*.62,11.46+i*.62,-.4,-.48)})}if(t!=='w')loose('#b9ae98',WOOD,()=>{for(const s of [-1,1])block(f,m_+s*.42-.38,m_+s*.42+.38,20,21.5,.08);block(f,m_-.9,m_+.9,20.3,20.42,.12)})
      const e={s:b,n:b,e:a,w:a}[t],top={s:.9,n:.9,e:1.9,w:1.9}[t],slope=16.2/(e+.5-top);for(const [y,w_,h_] of [[25.6,1.2,1.5],[31.4,1.3,1.4]]){const o=(y-24.4)/slope-.55;loose('#4a413d',WOOD,()=>block(f,m_-w_/2,m_+w_/2,y-.4,y+h_,-o,-o-1.1));loose('#2a2725',DARK,()=>block(f,m_-w_*.3,m_+w_*.3,y+.1,y+h_-.2,-o+.03,-o));loose('#c3b79f',WOOD,()=>block(f,m_-w_*.32,m_+w_*.32,y,y+h_*.45,-o+.07,-o));plane([[...f.at(m_-w_/2-.15,-o+.2),y+h_-.1],[...f.at(m_,-o+.2),y+h_+.55],[...f.at(m_,-o-1.6),y+h_+.55],[...f.at(m_-w_/2-.15,-o-1.2),y+h_-.1]],'#574b46',PLAIN);plane([[...f.at(m_+w_/2+.15,-o+.2),y+h_-.1],[...f.at(m_,-o+.2),y+h_+.55],[...f.at(m_,-o-1.6),y+h_+.55],[...f.at(m_+w_/2+.15,-o-1.2),y+h_-.1]],'#574b46',PLAIN)}}
    const at=([x,z,y])=>[[c[0]-x,c[1]-z,y],[c[0]+x,c[1]-z,y],[c[0]+x,c[1]+z,y],[c[0]-x,c[1]+z,y]],r=[[5.6,5.8,24.2],[4.9,5,25.3],[1.9,.9,40.4]].map(at),SL='#5e524d';for(let i=1;i<3;i++)for(let j=0;j<4;j++)plane([r[i-1][j],r[i-1][(j+1)%4],r[i][(j+1)%4],r[i][j]],SL,SLATE);plane([r[2][0],r[2][1],[c[0]+1.2,c[1],41.4],[c[0]-1.2,c[1],41.4]],SL,SLATE);plane([r[2][3],r[2][2],[c[0]+1.2,c[1],41.4],[c[0]-1.2,c[1],41.4]],SL,SLATE);plane([r[2][0],r[2][3],[c[0]-1.2,c[1],41.4]],SL,SLATE);plane([r[2][1],r[2][2],[c[0]+1.2,c[1],41.4]],SL,SLATE)
    for(const s of [-1,1])for(const t of [-1,1]){const q=[c[0]+s*4.35,c[1]+t*4.55];solid('#54483f',WOOD,box(q[0]-1,q[0]+1,q[1]-1,q[1]+1),24.3,26.3);for(let j=0;j<4;j++){const e=[[-1.25,-1.25],[1.25,-1.25],[1.25,1.25],[-1.25,1.25]],[u,v]=[e[j],e[(j+1)%4]];plane([[q[0]+u[0],q[1]+u[1],26.2],[q[0]+v[0],q[1]+v[1],26.2],[q[0],q[1],29.8]],SL,SLATE)}vane(q,29.7,1.1)}for(const s of [-1,1])vane([c[0]+s*1.1,c[1]],41.3,1.4)
  }

  function upper(){
    const [a,b,c,d]=[44.3,53.7,-25.3,-16],r=[[47.4,-21.6,25.8],[50.6,-21.6,25.8]];for(const [t,p0,p1,q] of [['e',c,d,b],['w',c,d,a],['s',a,b,d],['n',a,b,c]]){const f=W(t,p0,p1,q),h=f.long/2,way=t==='e'||t==='w';wall(f,6,21,[...(way?gate(f,h-.2,t==='e'?8.4:9.6,3,4.4,3):[]),...pair(f,[h-1.9,h+1.9],16.9,1.6,{n:1,w:.8,cross:true})],OLD);band(f,15.8,{h:.18,o:.12});band(f,20.7,{h:.3,o:.24});if(t==='e')loose(FINE,PLAIN,()=>{block(f,h-1,h+.6,14,15.6,.1);block(f,h-1.2,h+.8,15.6,15.8,.2)})}
    const e=[[a-.5,c-.5,20.8],[b+.5,c-.5,20.8],[b+.5,d+.5,20.8],[a-.5,d+.5,20.8]];plane([e[0],e[1],r[1],r[0]],'#686564');plane([e[3],e[2],r[1],r[0]],'#686564');plane([e[0],e[3],r[0]],'#686564');plane([e[1],e[2],r[1]],'#686564');vane([49,-21.6],25.8,1.4)
  }

  function ring(){
    const mid=[0,0];curtain([[53.4,-16],[53.2,-9],[54.8,-4.5],[53.2,.4],[48.4,10],[44.4,19.6],[41.2,28.8],[39.4,42.8]],6,18.8,{inside:[20,0]});curtain([[54.6,-14.9],[60,-14.8],[66.4,-14]],5,11.4,{inside:[60,0],thick:.9,crown:false,low:true});curtain([[66.4,-14],[65.8,-4],[64,6],[62,14],[60.2,19.8],[57,28.4],[53.4,36.8]],-1,11.2,{inside:[45,0],thick:1.1,crown:false,low:true});curtain([[53.4,36.8],[39.8,37]],-1,11.4,{inside:[50,0],thick:1,crown:false,low:true})
    // South wall below the stables, with corner platform; its foot leans out.
    curtain([[39.6,43],[33.4,42.8]],-1,19.4,{inside:mid,thick:2.2});curtain([[33.4,41.6],[11,42.2],[-9,44.4],[-31,46.6],[-41.6,46.9]],-1,19.2,{inside:mid,thick:2.4,crown:false,low:true});for(const [x,z] of [[33.4,42.4],[11,42.4],[-9,44.6]])k.using({ink:OLD,kind:RUBBLE},()=>{const f=W('s',x-.9,x+.9,z);block(f,0,1.8,-1,14,.7,-.6,1.2)})
    // West bastion before the gallery.
    curtain([[-70.6,20],[-70,35.8],[-58,42]],-5,20.4,{inside:[-55,25],thick:2.5,crown:false,low:true,ink:'#c3b699'});solid(OLD,RUBBLE,[[-68.4,20.4],[-62.2,20.4],[-61,30],[-57.4,37],[-59.4,39.6],[-67.8,35]],6,14.9,{top:['#a69a82',PAVING]});for(const [x,z] of [[-70.6,25.4],[-70.4,30]])loose('#2b2824',DARK,()=>block(W('w',z-.5,z+.5,x),0,1,16.6,17,.06,-.2));loose('#5a5d5f',IRON,()=>{const f=F([-61,30],[-62.2,20.6]);for(let i=0;i<=8;i++)block(f,i*f.long/8-.03,i*f.long/8+.03,14.9,15.9,.03,-.03);block(f,0,f.long,15.85,15.92,.03,-.03)})
    // North wall over the slope.
    curtain([[-38.6,-25],[-28,-27],[-10,-29.8],[10,-32.2]],-3,17.4,{inside:mid,thick:1.9,crown:false,low:true});curtain([[11,-34],[28,-36.8],[43.4,-39]],-3,17.8,{inside:mid,thick:1.9,crown:false,low:true});curtain([[-49.6,-18.4],[-38.6,-25]],-1,15.6,{inside:mid,thick:1.4,crown:false})
    const t=[-33.4,-24.4];k.using({ink:OLD,kind:RUBBLE},()=>tube(t,1.9,12,9,15.4,{openings:[[0,11,'rect',.7,1.9,.4,'dark'],[180,13,'rect',.5,.8,.4,'dark']]}));bell(t,[[2.3,15.3],[.1,18.2]],'#6c655d',12)
    // Remains of small houses on the inner side.
    for(const [a,b,c,d] of [[-15.8,-12.4,-27.4,-20.4],[1.2,4.4,-29.8,-22.4]]){solid(OLD,RUBBLE,box(a,b,c,d),9,14.4);plane([[a-.3,c,17.6],[a-.3,d+.4,17],[b+.3,d+.4,14.2],[b+.3,c,14.4]],TILE);wall(W('s',a,b,d),9,[[0,9],[b-a,9],[b-a,14.4],[0,17]],[[W('s',a,b,d).at(1.7),COURT,'round',1.2,2.2,.5,'dark']],OLD,RUBBLE)}solid(OLD,RUBBLE,box(35.8,37.2,-37,-28.6),9,17.2)
    // Walls of the outer ward and the two steps on the slope to the market.
    curtain([[70.6,-41],[88,-40.4],[105,-38.6]],-2,7.4,{inside:[88,0],thick:.9,crown:false});curtain([[111.4,19.6],[124,22.6],[133,26]],-1,7.7,{inside:[115,0],thick:1,crown:false})
    loose('#d6cdb8',ASHLAR,()=>{for(const [z,a,b] of [[50.4,-38,33],[55.4,-36,26]])for(let x=a;x<b;x+=4){const y=ground(x+2,z);k.solid(box(x,Math.min(b,x+4.05),z-.25,z+.25),y-1,y+.45)}})
  }

  function lower(){
    const {P,W:S}=GATE,[a,b]=[8.7,4.5],f=S('s',-a,a,b),n=S('n',-a,a,-b),q=[-6.6,-3.1,3.1,6.6]
    wall(f,-1,7.3,[[f.at(a),1.6,'round',3.1,4.1,3,'dark']],OLD,RUBBLE);loose('#b5765a',ASHLAR,()=>{for(let i=0;i<15;i++){const t=(i+.5)/15*Math.PI,o=[Math.cos(t),Math.sin(t)];k.beam(spot(f,a+o[0]*1.62,.06,4.2+o[1]*1.62),spot(f,a+o[0]*2.35,.06,4.2+o[1]*2.35),.3,.14)}});wall(f,7.3,12.2,pair(f,q.map(u=>u+a),8.5,2.2,{n:1,w:1.25,cross:true}),FINE);band(f,7.2,{h:.24,o:.2});band(f,11.6,{h:.2,o:.14});band(f,11.95,{h:.28,o:.36})
    loose(FINE,PLAIN,()=>{for(const u of [-4.6,-1.5,1.5,4.6]){block(f,u+a-.24,u+a+.24,7.6,11.4,.16);block(f,u+a-.34,u+a+.34,11.3,11.6,.26);block(f,u+a-.34,u+a+.34,7.45,7.7,.26)}block(f,a-.8,a+.8,8.2,10.6,.1);block(f,a-.55,a+.55,8.6,10,.24);block(f,a-.4,a+.4,10,10.7,.3);for(const s of [-1,1])block(f,a+s*.85-.18,a+s*.85+.18,8.5,10.2,.2)})
    wall(n,2,12.2,[[n.at(a),4.8,'round',3,3.6,3,'dark'],...pair(n,[a-6.4,a-3.2,a+3.2,a+6.4],8.7,2,{n:1,w:1.1,cross:true})],OLD);arch(n,a,4.8,6.9,1.5,.36,.1,12);band(n,11.95,{h:.28,o:.36});for(const s of ['e','w']){const g=S(s,-b,b,s==='e'?a:-a);wall(g,-1,12.2,pair(g,[2.4,6.6],8.6,2,{n:1,w:1.1,cross:true}),OLD);band(g,11.95,{h:.28,o:.36})}
    const e=[[-a-.5,b+.5,12.1],[a+.5,b+.5,12.1],[a+.5,-b-.5,12.1],[-a-.5,-b-.5,12.1]],r=[[-4.6,0,16.5],[4.6,0,16.5]],G='#68696c';plane([e[0],e[1],r[1],r[0]],G,TILES,P);plane([e[3],e[2],r[1],r[0]],G,TILES,P);plane([e[0],e[3],r[0]],G,TILES,P);plane([e[1],e[2],r[1]],G,TILES,P);ridge([-4.6,0],[4.6,0],16.55,P,G);smoke(3,.4,16.2,{P,h:1.2,w:.75,turn:45})
    // The terrace with its parasols.
    curtain([[93.8,18.4],[78,18],[62.4,17.6]],-1,8.2,{inside:[78,0],thick:1,crown:false});solid(OLD,RUBBLE,[[66.6,9.4],[93.4,9.6],[93.4,17.6],[66.6,17]],3,7.45,{top:['#b9ab92',PAVING]});for(let i=0;i<6;i++)for(const z of [11.3,15]){const x=69+i*3.9;loose('#f1ede2',LEAVES,()=>{k.cone(x,z,2.35,.15,9.7,10.6,4)});loose('#7b5a3f',WOOD,()=>{k.cone(x,z,.06,.06,7.4,10.6,5);k.cone(x+.9,z,.6,.6,8.1,8.18,8);k.cone(x+.9,z,.07,.07,7.4,8.1,5);for(const s of [-1,1]){k.cone(x+.9+s*.95,z+.2,.24,.24,7.85,7.92,6)}})}
  }

  function yard(){
    const y=COURT;flat([[-54.2,-2.5],[-46,-3.4],[-36,-2.6],[-35.6,21.6],[16,18.4],[12,28.8],[-34.6,32.4],[-43.4,37],[-46.4,34.2],[-49.4,28],[-49.8,20],[-43.2,20],[-43.2,8.7],[-54.2,8.7]],y+.02,GRAVEL,PAVING);flat([[-35.6,-1.8],[-8,-6.6],[23.6,-11],[15.4,17.6],[-34.8,21]],y+.05,GREEN,TURF)
    const track=(list,w)=>{for(let i=1;i<list.length;i++){const f=F(list[i-1],list[i]);flat([f.at(-.4,w/2),f.at(f.long+.4,w/2),f.at(f.long+.4,-w/2),f.at(-.4,-w/2)],y+.06+i*.002,GRAVEL,PAVING)}};track([[45,-20.6],[36,-19.6],[26,-15.6],[8,-10.6],[-14,-7],[-36,-3.4]],4.2);track([[33,-17],[27,-8],[20,5],[13,20]],3.8);track([[-23,-6],[-27,-14],[-32,-21]],1.8)
    // The chain around the lawn with its little posts, lamps and beds.
    loose('#4e5a55',IRON,()=>{const c=[[-35.2,-1.4],[-35,21],[15,17.8],[23,-10.6],[-35.2,-1.4]];for(let i=1;i<c.length;i++){const f=F(c[i-1],c[i]),n=Math.round(f.long/2.6);for(let j=0;j<n;j++){const [x,z]=f.at(j*f.long/n);k.cone(x,z,.05,.05,y,y+.75,5);const A=spot(f,j*f.long/n,0,y+.66),B=spot(f,(j+.5)*f.long/n,0,y+.42),C=spot(f,(j+1)*f.long/n,0,y+.66);k.beam(A,B,.03,.03);k.beam(B,C,.03,.03)}}for(const [x,z] of [[-37,20],[-37,2],[-4,21.4],[20,-9]]){k.cone(x,z,.06,.05,y,y+2.8,6);k.cone(x,z,.12,.24,y+2.8,y+3.2,6);k.cone(x,z,.28,.05,y+3.2,y+3.5,6)}})
    loose('#4d6b34',LEAVES,()=>{for(let i=0;i<14;i++){const z=1+i*1.4;k.cone(-34.2,z,.6,.3,y,y+.5+i%3*.15,7)}});for(let i=0;i<7;i++)loose(i%2?'#b24b58':'#d08fa0',LEAVES,()=>k.cone(-33.6,2+i*2.7,.35,.15,y+.1,y+.6,6))
    for(const [x,z,h,kind] of [[7,-17.4,14.5,'round'],[-12,-15.8,15,'round'],[-36.4,-9.4,11,'round'],[-18.4,-8.6,5,'round'],[43,-8.4,6.4,'round'],[37,.4,4.6,'bush'],[35.6,9,6.4,'round'],[33,-7.4,2,'bush'],[36,-9.4,2,'bush'],[-34,-23,3,'bush'],[46.6,-31.6,2,'bush']])p.tree(x,z,{y:y-.1,h,kind})
    for(const [x,z] of [[-38,6],[-40,14],[-10,24],[16,12],[30,-17],[40,-20],[-2,-9],[-30,26]])p.person(x,z,undefined,{y:y+.05});for(const [x,z] of [[56,24],[102,24],[80,-10],[72,-22]])p.person(x,z)
  }
}

const YARD=[[-54,-3],[-46,-3],[-40,-14],[-36,-21],[-18,-20],[30,-22],[44,-25],[52,-16],[51.6,-6],[51,0],[46.4,9],[41,20],[26,24],[12,28],[-34.6,31.4],[-43,36.4],[-48.4,30],[-49.2,20],[-43.3,20],[-43.3,8.7],[-54,8.7]],TERRACE=[[-55.4,20],[-62,20],[-61,30],[-57,37],[-52,36],[-55,28]]
const BARE=[[-73,-10],[-60,-20],[-40,-28],[10,-35],[42,-42],[72,-41],[72,-24],[67,-14],[66,8],[92,8],[126,8],[126,21],[92,20],[62,19],[54,38],[41,45],[-30,48],[-38,58],[-56,60],[-62,46],[-73,36]]
export const castle=surveyed({
  id:'bentheim',name:['Bentheim Castle','Burg Bentheim'],place:['Bad Bentheim, Lower Saxony','Bad Bentheim, Niedersachsen'],spot:[7.1564,52.30258],zero:80,office:'ni',survey:300,reach:190,
  look:{wall:['#c9a48f'],roof:['#9c6350'],without:BARE,windows:{wide:1.15,high:1.7,every:4.3,story:3.4}},level:[[YARD,COURT],[TERRACE,COURT+.1],[[[54,-13],[64.6,-12.6],[62,6],[60,14],[52,35],[41.4,35],[42,28],[49,10],[54,0]],10.35]],clear:(x,z)=>within(BARE,x,z),
  more:(k,ground,p)=>more(k,ground,p),sun:[205,42],woods:[300,.1],
  home:[[-6,12,4],222,26,190],mini:{view:[[0,12,4],218,32,230],foot:-8},table:[0,2,84,215],
  stages:[[1914,['Today','Heute'],['The castle with the Kronenburg as it was finished in 1914.','Die Burg mit der Kronenburg, wie sie 1914 fertig wurde.']]],
  sights:[[['Kronenburg from the court','Kronenburg vom Hof'],[-48,19,8],72,12,48],[['Battery tower','Batterieturm'],[-52,18,42],228,16,62],[['Powder tower','Pulverturm'],[31.6,22,21.4],330,8,46],[['Church and upper gate','Kirche und oberes Tor'],[60,20,-28],72,12,52],[['Stables','Marstall'],[-8,17,30],20,16,48],[['Lower gate','Unteres Tor'],[102,7,18],175,10,34]],
  story:[['The castle stands on a ridge of sandstone in flat country, the only castle on a height far around. A count of Northeim is named as its owner in 1020. In 1116 Duke Lothar, who fought against Emperor Henry V, took it and burnt it down. It was soon built again, and from the late 12th century a branch of the counts of Holland lived here and took the name of Bentheim.','Die Burg steht auf einem Rücken aus Sandstein im flachen Land, die einzige Höhenburg weit und breit. 1020 wird ein Graf von Northeim als ihr Besitzer genannt. 1116 nahm Herzog Lothar, der gegen Kaiser Heinrich V. kämpfte, sie ein und brannte sie nieder. Sie wurde bald wieder aufgebaut, und seit dem späten 12. Jahrhundert lebte hier ein Zweig der Grafen von Holland und nannte sich nach Bentheim.'],
    ['The round tower and the powder tower date from the time of the first heavy guns. In the wars against revolutionary France the castle served as a hospital; troops of General Vandamme shot it on fire and took it, and several houses beside the round tower were lost. From 1883 to 1914 the princes had the living quarters rebuilt in Gothic style. The family of Bentheim and Steinfurt still owns the castle.','Batterieturm und Pulverturm stammen aus der Zeit der ersten schweren Geschütze. In den Kriegen gegen das revolutionäre Frankreich diente die Burg als Lazarett; Truppen des Generals Vandamme schossen sie in Brand und nahmen sie ein, mehrere Bauten neben dem runden Turm gingen verloren. Von 1883 bis 1914 ließen die Fürsten die Wohnbauten neugotisch umbauen. Die Burg gehört noch heute der Familie zu Bentheim und Steinfurt.']],
  sources:[['Burgenwelt: Burg Bentheim','https://www.burgenwelt.org/deutschland/bentheim/object.php'],['Alle Burgen: Burg Bentheim','https://www.alleburgen.de/bd.php?id=17636']],
  about:['Drawn by hand: the plan and all heights after the official surface model of today, the walls after photographs from the ground and from the air. Estimated are the north sides above the wood, the south wall of the Kronenburg behind the bastion, the inner sides of the gates and small ornaments. The inside is not shown.','Von Hand gezeichnet: Grundriss und alle Höhen nach dem amtlichen Oberflächenmodell von heute, die Mauern nach Fotografien vom Boden und aus der Luft. Geschätzt sind die Nordseiten über dem Wald, die Südwand der Kronenburg hinter der Bastei, die Innenseiten der Tore und kleiner Schmuck. Das Innere wird nicht gezeigt.']
})
