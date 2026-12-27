import {surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,DARK,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// The rock with tower, main house, gate and drawbridge is drawn by hand after photographs, the outworks keep the measured walls of the official survey.
// The hall stands on the axis from north-west to south-east. The meadow under the tower lies at -1.8, the forecourt behind the gate at 7.8.
const STONE='#c9bea6',TUFF='#bdb096',TRIM='#d3c8ae',WHITE='#ece4d6',BROWN='#7b5548',RED='#b8614a',GREEN='#6f9187',CREAM='#d9cba9',GOLD='#c9a24a',OAK='#5a4a3c'
const A=[-1.3,-25.9],B=[4.5,-32.3],C=[13.5,-24],D=[7.7,-17.6],S=[15.7,-11.8],E=[20.8,-17.9],T=[7.43,-16.78]
const HALL=F(A,D),VALLEY=F(C,B),NORTHWEST=F(B,A),SOUTHEAST=F(D,C),LOWER=F(S,E),LOWERV=F(E,C),LOWERS=F([9.9,-17.1],S)
const steps=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n)

function openings(k){
  const {pane,round,loose,block,door,arch}=carpenter(k,{stone:STONE,trim:TRIM,roof:BROWN}),l=[],pair=(f,u,y,w=.62,h=1.4,o)=>l.push(...pane(f,u,y,w,h,{n:2,gap:.14,bars:[1,3],...o})),one=(f,u,y,w=.85,h=1.4,o)=>l.push(...pane(f,u,y,w,h,{bars:[2,3],...o}))
  // The long house beside the way, with the bay to the garden.
  const s=F([-35.2,6.8],[-13.7,11.8]);for(const u of steps(1,21.4,8))pair(s,u,8.6,.6,1.5);for(const u of [3,8.6,16.2,19.6])one(s,u,4.6,1,1.5);l.push(...door(s,5.8,2.4,1.5,2.4,'round'),...door(s,12.4,2.6,2.4,2.9,'segment'))
  const e=F([-13.7,11.8],[-13.1,8.6]);one(e,1.6,8.5);one(e,1.6,4.8)
  // The Knights' House and the Princes' House.
  const n=F([-8.1,20.3],[-22.7,19]),m=F([-22.7,19],[-32.9,18.1]);for(const u of steps(.6,14.2,6)){one(n,u,6.6,.95,1.6);one(n,u,3.1,.95,1.5)}for(const u of steps(.3,9.9,4)){one(m,u,6.4,.9,1.5);if(u<8)one(m,u,3,.9,1.4)}
  const g=F([-8.9,29.8],[-8.1,20.3]);for(const u of [4.2,6.4,8.6]){one(g,u,6.4,.95,1.6)}for(const u of [3.4,6.2])one(g,u,10.7,.8,1.3);
  const w=F([-14.6,39.3],[-9.6,39.7]);one(w,1.6,2.3,1.15,1.9);one(w,1.6,6.6,1.1,1.8);l.push(...round(w,1.4,11,.7,1.6),...round(w,3.4,11.3,.7,1.6),...round(w,3.9,14.3,.65,1.5))
  const v=F([-9.7,41.1],[-5.7,41.5]);one(v,2.1,2.1,1.5,2);pair(v,2.1,6.4,.95,2);one(v,1.8,.4,1.3,1.2)
  const o=F([-14.3,35.1],[-14.6,39.3]);one(o,2.1,2.4);one(o,2.1,6.6);one(o,2.1,10.6,.8,1.2);const q=F([-5.6,40],[-5.2,35.8]);one(q,2.1,2.6);one(q,2.1,6.7)
  // The gatehouse and the bastions.
  for(const [f,us,y] of [[F([-39,17.5],[-32.9,18.1]),[1.6,4.4],3.8],[F([50.3,45.5],[55.3,46.3]),[1.4,3.6],7.6],[F([47.9,38.5],[50.3,45.5]),[1.6,3.7,5.8],7.7],[F([50.3,45.5],[55.3,46.3]),[1.3,3.7],3.4]])for(const u of us)l.push([f.at(u),y,'segment',.95,.75,.45,'dark'])
  for(const [f,us] of [[F([-41.4,40.6],[-34.2,40.7]),[1.4,3.6,5.8]],[F([-40.8,36.4],[-41.4,40.6]),[1.2,3]],[F([-40.2,33.1],[-40.8,36.4]),[1.7]]])for(const u of us)l.push([f.at(u),4.3,'segment',.95,.7,.45,'dark'],[f.at(u),1,'segment',.9,.8,.5,'dark'])
  void loose;void block;void arch
  return l
}

function more(k,ground,p,data){
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:BROWN,dark:'#3a3532',bar:'#4a4742'}),{pane,loose,block,arch,saddle,finial,chimney,quoins,crown,spire,figure,steps:_}=m,u=(o,draw)=>k.using(o,draw);void _
  const item=(name,text,draw)=>u({item:{name,text}},draw)
  data.around.trees=data.around.trees.filter(([x,z])=>!(x>-3&&x<24&&z>-34&&z<4||x>-46&&x<-4&&z>-12&&z<42||x>76&&x<92&&z>8&&z<27||x>10&&x<46&&z>-12&&z<36||x>8&&x<34&&z>-48&&z<-24||x>62&&x<78&&z>14&&z<34))
  for(const [x,z,h] of [[27,6,8],[33,11,9],[13.6,6.6,5],[38,6,8],[23.5,11.5,6],[36,24,9],[41,31,10],[31,29,8],[43,19,8]])p.tree(x,z,{y:ground(x,z)-.3,h,ink:'#5d7540'})
  /** A wall with a gable in steps, seen from both sides: y0 its foot, eave, top of its last step, n steps on each side. */
  const stair=(f,y0,eave,top,n,ops,{ink=TUFF,kind=ASHLAR,wide=1.1,thick=.65,back=eave-.4}={})=>{
    const L=f.long,h=(top-eave)/n,run=(L-wide)/2/(n-1),edge=[];for(let i=0;i<n;i++){const a=L-run*i;edge.push([a,eave+h*i],[a,eave+h*(i+1)])}
    const all=[...edge,...[...edge].reverse().map(([a,y])=>[L-a,y])];u({ink,kind},()=>{front(k,f,[[0,y0],[L,y0],...all],ops);const g=F(f.at(L,-thick),f.at(0,-thick));front(k,g,[[0,back],[L,back],...all],[])
      for(let i=0;i<n;i++)for(const s of [0,1]){const a=s?run*i:L-run*i,q=F(f.at(a,s?-thick:0),f.at(a,s?0:-thick));front(k,q,[[0,eave+h*i],[thick,eave+h*i],[thick,eave+h*(i+1)],[0,eave+h*(i+1)]])}})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++)for(const s of [0,1]){const a=run*i,b=i===n-1?L/2+.05:run*(i+1)+.12;block(f,s?L-b:a-.1,s?L-a+.1:b,eave+h*(i+1),eave+h*(i+1)+.18,.12,-thick-.12)}})
    return {run,h}
  }
  const walls=(ink,kind,f,y0,y1,ops)=>u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops))
  /** Pointed windows side by side, the middle one higher where there are three. */
  const lancets=(f,c,y,h,n,w=.58)=>{const o=[];for(let i=0;i<n;i++){const v=c+(i-(n-1)/2)*(w+.2),t=n===3&&i===1?h+.45:h;o.push([f.at(v),y,'pointed',w,t,.32,'pane']);loose('#4a4742',PLAIN,()=>{block(f,v-.025,v+.025,y,y+t-.25,-.2,-.26);for(const q of [.33,.62])block(f,v-w/2,v+w/2,y+t*q-.02,y+t*q+.02,-.2,-.26)})}
    loose(TRIM,PLAIN,()=>{const r=(n*(w+.2))/2+.1;block(f,c-r,c+r,y-.2,y,.14);for(let i=0;i<=n;i++)block(f,c+(i-n/2)*(w+.2)-.07,c+(i-n/2)*(w+.2)+.07,y,y+h-.35,.05)});return o}
  /** A shaft of stone or wood with an eight-sided hat and a golden ball. */
  const hat=(x,z,r,y,h,ink=GREEN,n=8)=>{loose(ink,SLATE,()=>{k.cone(x,z,r*1.32,r*.72,y,y+h*.2,n);k.cone(x,z,r*.72,.05,y+h*.2,y+h,n)});loose(GOLD,IRON,()=>{k.cone(x,z,.03,.03,y+h-.1,y+h+.8,5);k.cone(x,z,.05,.13,y+h+.1,y+h+.22,7);k.cone(x,z,.13,.04,y+h+.22,y+h+.36,7)})}
  const red=(path,y0,y1,{thick=.55,ink=STONE,coat=true}={})=>{const l=k.lengthOf(path,false),o={closed:false};u({ink,kind:RUBBLE},()=>{for(let i=1;i<path.length;i++){const f=F(path[i-1],path[i]),lo=Math.min(ground(...path[i-1]),ground(...path[i]),y0)-1;void l;k.solid([f.at(0,thick/2),f.at(f.long,thick/2),f.at(f.long,-thick/2),f.at(0,-thick/2)],lo,y1)}});if(coat)loose(RED,TILES,()=>{for(let i=1;i<path.length;i++){const f=F(path[i-1],path[i]),q=(a,b,y)=>spot(f,a,b,y),L=f.long,w=thick/2+.22;k.quad(q(-.1,w,y1-.05),q(L+.1,w,y1-.05),q(L+.1,0,y1+.4),q(-.1,0,y1+.4));k.quad(q(L+.1,-w,y1-.05),q(-.1,-w,y1-.05),q(-.1,0,y1+.4),q(L+.1,0,y1+.4))}});void o}

  item(['The tower','Der Turm'],['The round tower of the castle, white over its foot with eight sides. Its battlements stand about 39 metres above the meadow.','Der runde Turm des Schlosses, weiß über einem achteckigen Fuß. Seine Zinnen stehen etwa 39 Meter über der Wiese.'],tower)
  item(['Main house','Hauptbau'],['Hall of arms, chapel, tap room and the knights’ hall lie in this narrow house on the rock, begun in 1840 on the foot of the castle of about 1390.','Waffenhalle, Kapelle, Trinkstube und Rittersaal liegen in diesem schmalen Haus auf dem Fels, 1840 auf den Grundmauern der Burg von etwa 1390 begonnen.'],house)
  item(['Gate and drawbridge','Tor und Zugbrücke'],['The only way to the rock: a wooden bridge over the cleft, its last part drawn up by two beams.','Der einzige Weg auf den Felsen: eine hölzerne Brücke über die Schlucht, deren letztes Stück zwei Balken hochziehen.'],gate)
  item(['Princes’ House and Mathilda Tower','Fürstenbau und Mathildenturm'],['The house in which the family lives, added in 1901 to the older outworks.','Das Wohnhaus der Familie, 1901 an die älteren Vorwerke angebaut.'],princes)
  item(['Augusta Bastion','Augustenbastion'],['A round work for guns on the cliff to the east, with four turrets.','Ein rundes Geschützwerk auf dem Felsen im Osten, mit vier Türmchen.'],augusta)
  outworks();garden()

  function tower(){
    const [x,z]=T,R=3.28,flats=[],ops=[],low=drum(x,z,3.55,[[225,1.4],[150,1.4]],40)
    const add=(t,y,h,n=1,w=.62)=>{const f=side(x,z,R,t,n>1?1.9:1.3),c=f.long/2;for(let i=0;i<n;i++){const v=c+(i-(n-1)/2)*.8;ops.push([f.at(v),y,'pointed',w,h,.4,'pane'])}loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++)block(f,c+(i-n/2)*.8-.07,c+(i-n/2)*.8+.07,y,y+h-.4,.05);block(f,c-n*.4-.1,c+n*.4+.1,y-.15,y,.1)})
      if(n>1)loose('#a4513f',PLAIN,()=>{for(let i=0;i<11;i++){const a=i/10*Math.PI,[q]=[c+Math.cos(a)*1.25],Y=y+h-.55+Math.sin(a)*1.3,s=side(x,z,R,t-(q-c)/R*57.3,.3);block(s,0,.3,Y,Y+.3,.06)}})}
    for(const [t,l] of [[225,[[15.2,1.7],[18.6,1.8],[22.1,1.8],[25.6,1.8]]],[150,[[11,1.7],[15.4,1.7],[19,1.7],[23,1.8]]],[330,[[27.4,1.7],[23.4,1.7]]],[60,[[27.4,1.7]]]]){flats.push([t,1.3]);for(const [y,h] of l)add(t,y,h)}
    for(const t of [205,128,300]){flats.push([t,1.9]);add(t,t===128?27.2:29.2,2,2,.6)}for(const t of [225,150,85,265,350]){if(!flats.some(q=>q[0]===t))flats.push([t,1]);const f=side(x,z,R,t,1.3);ops.push([f.at(.65),32.2,'rect',.3,1.4,.4,'dark'])}
    u({ink:WHITE,kind:PLASTER},()=>{k.solid(arc(x,z,3.95,22.5,382.5,8),-6,6.2);k.cone(x,z,3.75,3.5,6.2,6.7,40);k.solid(low,6.3,14.4);k.solid(drum(x,z,R,flats,48),14.4,36,{openings:ops})})
    loose('#d8cfbf',PLAIN,()=>{k.cone(x,z,3.72,3.5,14.3,14.75,40);k.cone(x,z,3.95,3.75,6.05,6.4,8)})
    crown(x,z,R,35.6,{out:.55,drop:1.6,n:40,breast:.7,high:.55,merlon:.95,gap:.5,ink:WHITE,pointed:true})
    loose('#3a3532',DARK,()=>{for(let i=0;i<10;i++){const f=side(x,z,R+.02,i*36+10,.5);k.polygon([[.1,34.2],[.4,34.2],[.4,34.8],[.25,35.05],[.1,34.8]].map(([a,y])=>spot(f,a,.1,y)))}})
    loose('#8c8a84',PAVING,()=>{k.cone(x,z,R,R,36,36.1,32);k.cone(x,z,1.2,1.2,36,37.2,14);k.cone(x,z,1.35,.3,37.2,37.7,14)});loose('#5d5a54',IRON,()=>k.cone(x,z,.07,.03,37.5,44,6))
  }
  function house(){
    // The hall with its high gables to the valley and over the lower house.
    const eave=20.4,ops=[],o2=[],G=NORTHWEST,L=G.long
    for(const c of [3,6.6]){ops.push(...pane(HALL,c,17.2,.55,1.7,{n:2,gap:.14,bars:[1,4]}),...lancets(HALL,c,13,2.3,3,.5))}ops.push(...pane(HALL,2.2,8.2,.6,1),...pane(HALL,7.6,7.6,.4,1,{bars:null}))
    walls(TUFF,ASHLAR,HALL,-7,eave,ops)
    // To the valley: three storeys, and arcades on the rock.
    const V=VALLEY,v=[];for(const c of [2.2,5.4]){v.push(...lancets(V,c,17,1.9,2),...lancets(V,c,13,2.1,2))}for(const c of [9.4])v.push(...lancets(V,c,17,1.9,2),...lancets(V,c,13,2.1,2));for(const c of [2.6,5.2])v.push([V.at(c),7.2,'round',1.7,3.6,1.3,'wall']);v.push([V.at(8.8),7.6,'round',1.2,2.8,.4,'pane'])
    loose('#a4513f',PLAIN,()=>{for(const c of [2.2,5.4,9.4])arch(V,c,17,18.75,.86,.2,.05,8)});loose(TRIM,PLAIN,()=>{for(const c of [2.6,5.2])arch(V,c,7.2,9.95,.88,.25,.08,10);block(V,0,L+3.6,11.9,12.15,.1)});walls(TUFF,ASHLAR,V,-14,eave,v)
    // Gable with round window, a knight on a console and the bay with its balcony.
    o2.push([G.at(L/2),20.9,'ring',1.3,1.3,.4,'pane'],[G.at(L/2-.75),17.2,'pointed',.8,2.1,.35,'pane'],[G.at(L/2+.75),17.2,'pointed',.8,2.1,.35,'pane'],[G.at(1),17.5,'pointed',.62,2.2,.35,'pane'],[G.at(L-1),17.5,'pointed',.62,2.2,.35,'pane'],[G.at(1.1),8,'rect',.5,1.2,.35,'dark'],[G.at(L-1.1),8.4,'rect',.5,1.2,.35,'dark'])
    stair(G,-12,eave,26.6,7,o2);loose(TRIM,PLAIN,()=>{for(let i=0;i<18;i++){const g=t=>[L/2+Math.cos(t)*.8,21.55+Math.sin(t)*.8],a=g(i/18*6.2832),b=g((i+1)/18*6.2832);k.beam(spot(G,a[0],.06,a[1]),spot(G,b[0],.06,b[1]),.18,.14)}block(G,L/2-.35,L/2+.35,23,23.25,.6);block(G,L/2-.2,L/2+.2,22.6,23,.35)});{const [x,z]=G.at(L/2,.35);figure(x,23.25,z,1.5,{ink:'#a89c82',turn:G.turn+90});finial(...[G.at(L/2,-.3)[0],26.75,G.at(L/2,-.3)[1]],1.2)}
    const [bx,bz]=G.at(L/2,.35),R=2,ring=arc(bx,bz,R,22.5,382.5,8),sides=ring.map((a,i)=>F(ring[(i+1)%8],a)),bo=[];sides.forEach(f=>{if(f.n[0]*G.n[0]+f.n[1]*G.n[1]>-.1)bo.push([f.at(f.long/2),12.9,'pointed',.72,2.5,.3,'pane'],[f.at(f.long/2),8.6,'pointed',.4,1.3,.3,'dark'])})
    u({ink:'#cdc2aa',kind:ASHLAR},()=>k.solid(ring,-10,16.6,{openings:bo}));loose(TRIM,PLAIN,()=>{for(const f of sides){block(f,-.1,f.long+.1,12.2,12.5,.16);block(f,-.15,f.long+.15,16.3,16.75,.3);block(f,-.15,f.long+.15,17.7,17.95,.28,.04);for(const q of [.05,f.long-.05])block(f,q-.14,q+.14,16.75,17.8,.26,.02);for(let i=0;i<3;i++){const c=f.long*(i+.5)/3;for(let j=0;j<6;j++){const g=t=>[c+Math.cos(t)*.2,17.22+Math.sin(t)*.36],a=g(j/6*6.2832),b=g((j+1)/6*6.2832);k.beam(spot(f,a[0],.15,a[1]),spot(f,b[0],.15,b[1]),.12,.09)}}}})
    // South-eastern gable over the lower roof, with the bell turret on it.
    const X=SOUTHEAST,XL=X.long;stair(X,eave-4,eave,26.2,6,lancets(X,XL*.7,21.3,1.5,1),{back:eave-.3})
    saddle(A,B,D,C,[(A[0]+B[0])/2,(A[1]+B[1])/2],[(C[0]+D[0])/2,(C[1]+D[1])/2],eave,25.4,{ink:BROWN,kind:TILES,over:.3})
    chimney(5.4,-22.2,HALL.turn,22.6,26.4,{l:1.5,w:.9,flues:2,ink:'#a99d86'});chimney(5.4,-29,HALL.turn,22,25.4,{l:1,w:.9,flues:1,ink:'#a99d86'})
    {const [x,z]=X.at(XL/2,.35);loose('#3b3a3a',WOOD,()=>{for(const [a,b] of [[-.42,-.42],[.42,-.42],[.42,.42],[-.42,.42]])k.beam([x+a,22.4,z+b],[x+a*.9,28.4,z+b*.9],.16,.16);for(const y of [25.8,27,28.3])k.box(frame(x,z,45),.9,.9,y,y+.14);k.beam([x-.4,25.9,z-.4],[x+.4,27,z+.4],.1,.1);k.beam([x+.4,25.9,z-.4],[x-.4,27,z+.4],.1,.1)});loose('#8c7240',IRON,()=>{k.cone(x,z,.27,.14,27.15,27.6,10)});loose('#474a4c',SLATE,()=>{k.cone(x,z,1.05,.5,28.35,28.95,8);k.cone(x,z,.5,.05,28.95,33,8)});loose(GOLD,IRON,()=>{k.cone(x,z,.03,.03,32.9,34.2,5);k.cone(x,z,.06,.17,33.1,33.27,8);k.cone(x,z,.17,.05,33.27,33.45,8)})}
    // The lower house: its gable to the bridge with three pairs of windows, three high ones and the chapel's window.
    const f=LOWER,M=f.long,q=[...lancets(f,1.75,12,1.85,2),...lancets(f,4.05,12,1.85,2),...lancets(f,6.25,12,1.85,2),...lancets(f,4.05,15.1,1.8,3),[f.at(4.05),19.05,'ring',.6,.6,.35,'pane'],[f.at(5.1),9.2,'round',1.75,1.25,.4,'pane']]
    stair(f,-10,17.1,22,6,q);loose('#a4513f',PLAIN,()=>{for(let i=0;i<9;i++){const a=(.12+i/8*.76)*Math.PI;k.beam(spot(f,4.05+Math.cos(a)*.5,.03,19.35+Math.sin(a)*.5),spot(f,4.05+Math.cos(a)*.95,.03,19.35+Math.sin(a)*.95),.2,.08)}})
    loose(TRIM,PLAIN,()=>{arch(f,5.1,9.2,9.6,.88,.16,.06,10);for(const a of [-.32,.3])block(f,5.1+a-.04,5.1+a+.04,9.2,10.2,-.12,-.24);block(f,4,6.2,9,9.2,.12);block(f,M/2-.32,M/2+.32,22,23.1,.12,-.75);k.tri(spot(f,M/2-.5,.15,23.1),spot(f,M/2+.5,.15,23.1),spot(f,M/2,.15,23.8),[[0,0],[1,0],[.5,1]]);block(f,M/2-.45,M/2+.45,23.05,23.25,.2,-.8)});{const [x,z]=f.at(M/2,-.3);finial(x,23.2,z,1.3)};quoins(f,M,6,16.8,{out:.06});quoins(f,0,8,16.8,{out:.06})
    const g=LOWERV,go=[];for(const c of [1.5,3,4.5,5.7])go.push(...pane(g,c,13,.42,1.7,{n:2,gap:.1,bars:[1,3]}));go.push([g.at(1.4),8.6,'pointed',.55,1.5,.35,'pane'],[g.at(4),8.6,'pointed',.55,1.5,.35,'pane'],[g.at(8.2),7.4,'round',1.5,3.2,1.2,'wall']);walls(TUFF,ASHLAR,g,-14,17.1,go)
    const h=LOWERS,hs=[];for(const c of [2.6,5.4])hs.push(...pane(h,c,12.6,.8,1.9,{n:2,gap:.14,bars:[1,3]}));walls(TUFF,ASHLAR,h,-6,17.1,hs)
    saddle([10.6,-16.3],[13.6,-24.1],S,E,[11,-20.7],[(S[0]+E[0])/2,(S[1]+E[1])/2],17.1,21.4,{ink:BROWN,kind:TILES,over:.3});chimney(12.6,-17,LOWERS.turn,18.4,21.6,{l:.8,w:.8,flues:1,ink:'#a99d86'})
    // A bay of wood over the valley, dormers and the turret on the corner.
    {const w=g.part(6.6,8.8,0),c=w.long/2;loose(CREAM,PLASTER,()=>{block(w,0,2.2,12.3,15.6,1);});loose(TRIM,PLAIN,()=>{block(w,-.1,2.3,12,12.35,1.12);block(w,.3,1.9,11.4,12,.7)});loose('#363e45',GLASS,()=>{for(const a of [-.6,0,.6])k.quad(...[[-.22,13],[.22,13],[.22,15],[-.22,15]].map(([s,y])=>spot(w,c+a+s,1.02,y)))});loose('#474a4c',SLATE,()=>{const P=(a,o,y)=>spot(w,a,o,y);k.quad(P(-.2,1.2,15.6),P(2.4,1.2,15.6),P(2,0,16.6),P(.2,0,16.6))})}
    for(const c of [2.6,5]){const [x,z]=g.at(c,-.9);m.dormer(x,z,g.turn+90,17.9,{w:1.05,h:.9,deep:1.6,ink:CREAM,kind:PLASTER})}
    {const [x,z]=[20.95,-18.1],r=.92,o=[],R=arc(x,z,r,22.5,382.5,8);R.map((a,i)=>F(R[(i+1)%8],a)).forEach(f=>o.push([f.at(f.long/2),16,'pointed',.36,1.15,.16,'pane']));loose(TRIM,PLAIN,()=>{k.cone(x,z,.12,.4,12.9,13.6,8);k.cone(x,z,.4,.7,13.6,14.1,8);k.cone(x,z,.7,1.02,14.1,14.7,8)});u({ink:'#cfc4aa',kind:ASHLAR},()=>k.solid(R,14.65,17.6,{openings:o}));loose(TRIM,PLAIN,()=>{k.cone(x,z,1.04,1.04,15.55,15.75,8);k.cone(x,z,1.06,1.06,17.45,17.65,8)});hat(x,z,1.02,17.6,2.9,'#4f5a58')}
  }
  function gate(){
    const W=[14.1,-4.6],Q=[22.4,-8],g=F(W,Q),side0=[[10.2,-14],[11.4,-11],[12.6,-8.6],[13.6,-6.4]],round_=[Q,[22.7,-9.3],[22.3,-10.6],[21,-11.7],[19.6,-12.6]],yard=[...side0,W,Q,...round_.slice(1),S]
    u({ink:STONE,kind:RUBBLE},()=>{k.solid(yard,-12,7.75,{top:['#a79c8a',PAVING]});for(const path of [[...side0.slice().reverse()],round_.slice()]){for(let i=1;i<path.length;i++){const f=F(path[i-1],path[i]);void f}}
      const ringed=(path,y)=>k.parapet(path,7.7,{closed:false,thick:.45,breast:y-8.6,high:.65,merlon:.9,gap:.55,loops:false});ringed([W,...side0.slice().reverse()],10.7);ringed(round_,11.4);ringed(round_.slice().reverse(),11.4)
      k.solid([g.at(0),g.at(g.long),g.at(g.long,-.8),g.at(0,-.8)],7.7,11.4,{openings:[[g.at(3),7.8,'pointed',1.9,2.9,.75,'door']]});k.solid([g.at(1.2),g.at(4.8),g.at(4.8,-.8),g.at(1.2,-.8)],11.4,12.9)
      k.parapet([g.at(1.2,-.4),g.at(4.8,-.4)],12.85,{closed:false,thick:.7,breast:.25,high:.5,merlon:.95,gap:.5,loops:false});k.parapet([g.at(4.9,-.4),g.at(g.long,-.4)],11.35,{closed:false,thick:.6,breast:.3,high:.6,merlon:.85,gap:.5,loops:false})})
    loose(TRIM,PLAIN,()=>{arch(g,3,7.8,9.75,1,.28,.14,10);block(g,1.7,4.3,11.1,11.35,.18);block(g,1.7,1.95,9.8,11.1,.12);block(g,4.05,4.3,9.8,11.1,.12);block(g,2.55,3.45,11.5,12.8,.12);block(g,0,g.long,7.3,7.5,.1)})
    loose('#a89c82',PLAIN,()=>{for(const s of [-.25,.25])k.polygon([[-.2,12.7],[-.2,12.2],[0,11.9],[.2,12.2],[.2,12.7]].map(([a,y])=>spot(g,3+s+a,.16,y)))})
    // Two knights on consoles under little roofs, and the turrets of the gate.
    for(const c of [1.1,4.9]){const [x,z]=g.at(c,.42);loose(TRIM,PLAIN,()=>{block(g,c-.3,c+.3,8.3,8.6,.6);block(g,c-.18,c+.18,7.8,8.3,.4);for(const s of [-1,1])k.beam(spot(g,c+s*.55,.4,9.9),spot(g,c,.4,10.45),.85,.12)});figure(x,8.6,z,1.25,{ink:'#b7ab90',turn:g.turn+90,n:7})}
    for(const c of [.55,5.3]){const [x,z]=g.at(c,.1),R=arc(x,z,.52,22.5,382.5,8);loose(TRIM,PLAIN,()=>{k.cone(x,z,.15,.62,10.6,11.7,8)});u({ink:'#cfc4aa',kind:PLAIN},()=>k.solid(R,11.7,13.2,{openings:R.map((a,i)=>F(R[(i+1)%8],a)).map(f=>[f.at(f.long/2),12.2,'rect',.14,.6,.1,'dark'])}));loose('#a39a87',PLAIN,()=>{k.cone(x,z,.7,.66,13.2,13.4,8);k.cone(x,z,.62,.06,13.4,15.4,8);k.cone(x,z,.05,.16,15.4,15.6,7);k.cone(x,z,.16,.03,15.6,15.85,7)})}
    // The small round tower between forecourt and house.
    u({ink:STONE,kind:RUBBLE},()=>{k.cone(18.2,-12.9,1.2,1.2,-9,12.1,18)});crown(18.2,-12.9,1.2,12.2,{out:.24,drop:.6,n:18,breast:.3,high:.5,merlon:.5,gap:.32,thick:.24});loose('#3a3532',DARK,()=>{const f=side(18.2,-12.9,1.2,150,.6);k.quad(...[[.12,10],[.48,10],[.48,10.9],[.12,10.9]].map(([a,y])=>spot(f,a,.05,y)))})
    // The bridge: beams, planks, rails with crosses, a pier of stone and the two arms that lift it.
    const from=g.at(3,.05),to=[19.3,3.2],b=F(from,to),L=b.long,y0=7.55,y1=5.5,Y=t=>y0+(y1-y0)*t/L,wood=(p,q,w=.16,h=w)=>k.beam(p,q,w,h)
    loose(OAK,WOOD,()=>{for(const o of [-.95,.95]){wood(spot(b,0,o,Y(0)-.3),spot(b,L,o,Y(L)-.3),.28,.36)
        for(const h of [.55,1.05])wood(spot(b,0,o,Y(0)+h),spot(b,L,o,Y(L)+h),.1,.1);const n=8;for(let i=0;i<=n;i++){const t=L*i/n;wood(spot(b,t,o,Y(t)-.2),spot(b,t,o,Y(t)+1.12),.12);if(i<2){const t2=L*(i+1)/n;wood(spot(b,t,o,Y(t)+.05),spot(b,t2,o,Y(t2)+1),.08);wood(spot(b,t,o,Y(t)+1),spot(b,t2,o,Y(t2)+.05),.08)}}
        const c=L*.5;for(const s of [-1,1])wood(spot(b,c,o*.8,Y(c)-2.1),spot(b,c+s*1.9,o*.8,Y(c+s*1.9)-.45),.2)
        wood(spot(b,-1.1,o,11.6),spot(b,2.4,o,12.1),.18)}wood(spot(b,2.35,-1,12.1),spot(b,2.35,1,12.1),.14)})
    loose('#8a7d6c',WOOD,()=>{const n=34;for(let i=0;i<n;i++){const t=L*(i+.5)/n;k.beam(spot(b,t,-1,Y(t)-.05),spot(b,t,1,Y(t)-.05),L/n-.05,.08)}});loose('#4a4742',IRON,()=>{for(const o of [-.95,.95])k.beam(spot(b,2.3,o,12.05),spot(b,2.5,o,Y(2.5)+.1),.035,.035)})
    u({ink:STONE,kind:RUBBLE},()=>{const c=L*.5;k.solid([b.at(c-.55,.95),b.at(c+.55,.95),b.at(c+.55,-.95),b.at(c-.55,-.95)],-6,Y(c)-.55);k.solid([b.at(L-.4,1.3),b.at(L+2.6,1.5),b.at(L+2.6,-1.5),b.at(L-.4,-1.3)],-6,y1-.05,{top:['#a79c8a',PAVING]});for(const o of [-1.3,1.3])k.solid([b.at(L+.2,o+.2),b.at(L+2.6,o+.2),b.at(L+2.6,o-.2),b.at(L+.2,o-.2)],y1-.1,y1+.8)})
  }
  function princes(){
    // The Mathilda Tower with its skirt roof, and the garden front of the Princes' House.
    const [x,z]=[-41.4,-6.4],R=3.05,fl=[[200,1.4],[250,1.4],[300,1.4],[340,1.4]],ops=fl.map(([t])=>[side(x,z,R,t,1.4).at(.7),6,'segment',.95,.65,.4,'dark']),up=fl.map(([t])=>[side(x,z,R+.35,t+15,1.2).at(.6),10,'rect',.4,.7,.3,'dark'])
    u({ink:STONE,kind:RUBBLE},()=>{k.cone(x,z,4.35,4.35,-4,3.3,36);k.solid(drum(x,z,R,fl,36),3,8.4,{openings:ops});k.solid(drum(x,z,R+.35,fl.map(([t])=>[t+15,1.2]),36),8.4,11.2,{openings:up})})
    loose('#a4513f',PLAIN,()=>{for(let i=0;i<22;i++){const f=side(x,z,R,i*360/22,.6);block(f,.05,.55,7.9,8.3,.36)}});loose(TRIM,PLAIN,()=>{for(let i=0;i<22;i++){const f=side(x,z,R,(i+.5)*360/22,.3);block(f,0,.3,7.4,8.4,.34)}k.cone(x,z,R+.5,R+.5,8.35,8.6,36)})
    loose(RED,TILES,()=>{k.cone(x,z,4.75,R,3.1,4.8,36);k.cone(x,z,R+.85,.12,11.1,16.2,36)});finial(x,16.2,z,1.8)
    const f=F([-40.4,-3.5],[-36.9,2]),L=f.long,o=[];for(const c of [1.55,L-1.6]){o.push(...[-.46,.46].flatMap(s=>[[f.at(c+s,.35),8,'round',.78,2.1,.35,'pane'],[f.at(c+s,.35),3.4,'round',.8,2.1,.35,'pane']]));loose(TRIM,PLAIN,()=>{for(const y of [8,3.4]){for(const s of [-.46,.46])arch(f,c+s,y,y+1.7,.42,.16,.42,8);block(f,c-1.1,c+1.1,y-.2,y,.5);block(f,c-.05,c+.05,y,y+1.7,.4,.05);for(const s of [-.46,.46])block(f,c+s-.36,c+s+.36,y+1.05,y+1.11,.2,.1)}})}
    u({ink:CREAM,kind:ASHLAR},()=>{front(k,f,[[0,-4],[L,-4],[L,12.3],[0,12.3]],o,.35);const a=F(f.at(L,.35),f.at(L,-1));front(k,a,[[0,-4],[1.35,-4],[1.35,12.3],[0,12.3]])});loose(TRIM,PLAIN,()=>{block(f,-.1,L+.1,12.1,12.45,.6);block(f,0,L,6.6,6.85,.45)})
    for(const c of [1.6,L-1.7]){const [a,b]=f.at(c,.1);m.dormer(a,b,f.turn+90,13,{w:1.1,h:1.1,deep:2.4,ink:CREAM,kind:PLASTER})}
    // The turret with battlements, and the little towers beside it.
    u({ink:STONE,kind:RUBBLE},()=>k.solid(arc(-35.6,2,1.7,22.5,382.5,8),-4,13.4));crown(-35.6,2,1.7,13.5,{out:.28,drop:.7,n:8,breast:.4,high:.6,merlon:.7,gap:.45,turn:22.5});loose('#3a3532',DARK,()=>{for(const [t,y] of [[225,6],[225,9.6],[180,11.5],[270,11.5]]){const g=side(-35.6,2,1.58,t,.6);k.quad(...[[.16,y],[.44,y],[.44,y+1],[.16,y+1]].map(([a,v])=>spot(g,a,.04,v)))}})
    loose(RED,TILES,()=>{k.cone(-31.79,-7.19,1.95,.08,13.3,17.2,18)});finial(-31.79,17.2,-7.19,.9);loose('#54605f',SLATE,()=>{k.cone(-22.4,.6,.62,.05,14.6,18.6,8)});finial(-22.4,18.6,.6,.8)
  }
  function augusta(){
    const [x,z]=[84.93,18.92],R=4.5,g=ground(78,22),fl=[...Array(12)].map((_,i)=>[i*30+15,1.1]),lo=fl.filter((_,i)=>i%2).map(([t])=>[side(x,z,R,t,1.1).at(.55),8.2,'rect',.75,.5,.4,'dark']),up=fl.map(([t])=>[side(x,z,R+.2,t,1.1).at(.55),13.2,'pointed',.5,1.05,.3,'pane'])
    u({ink:STONE,kind:RUBBLE},()=>{k.solid(drum(x,z,R,fl,36),-16,12.2,{openings:lo});k.solid(drum(x,z,R+.2,fl,36),12.2,15.6,{openings:up});for(const d of [0,1]){const w=side(x,z,R-d*.6,297,3.4),c=[w.at(0,2.8),w.at(3.4,2.8),w.at(3.4,-1),w.at(0,-1)];if(!d)k.solid(c,g-3,g+4.2,{openings:[[F(c[0],c[1]).at(1.7),g,'round',1.9,2.6,.8,'dark']]})}})
    loose('#a4513f',PLAIN,()=>{for(const [t] of fl){const f=side(x,z,R+.2,t,1.4);block(f,.25,.4,13,14,.1);block(f,1,1.15,13,14,.1);for(const s of [-1,1])k.beam(spot(f,.7+s*.45,.06,13.95),spot(f,.7,.06,14.5),.14,.1);block(f,.1,1.3,12.8,13,.16)}});loose(TRIM,PLAIN,()=>k.cone(x,z,R+.35,R+.35,12.1,12.35,36))
    loose(GREEN,SLATE,()=>k.cone(x,z,R+.75,.2,15.5,17.7,36));for(let i=0;i<24;i++){const a=i/24*6.2832,s=Math.sin(a),c=-Math.cos(a);loose(GREEN,PLAIN,()=>k.beam([x+s*(R+.7),15.6,z+c*(R+.7)],[x+s*.2,17.7,z+c*.2],.06,.1))}
    for(const t of [27,117,207,297]){const a=t/57.2958,X=x+Math.sin(a)*(R+.25),Z=z-Math.cos(a)*(R+.25);u({ink:'#cfc4aa',kind:PLAIN,loose:true},()=>{k.cone(X,Z,.25,.75,11,12.4,12);k.cone(X,Z,.75,.75,12.4,16.6,12);k.cone(X,Z,.86,.86,16.4,16.65,12)});hat(X,Z,.72,16.6,3.4)}
    // Walls towards the way.
    red([[78,21.6],[74.6,24.4],[71.4,23.2]],3,8.4);red([[79.6,25],[72,30],[62,33.6],[59.4,36.4]],3,6.8,{coat:false})
  }
  function outworks(){
    // The stepped gables of the Knights' House, its green stair tower and the orange cones.
    const s=F([-14.7,39.35],[-5.5,40.05]);stair(s.part(0,8.6,.12),12.9,13.6,19.7,7,[...m.round(s.part(0,8.6,.12),3.3,13.9,.7,1.5),...m.round(s.part(0,8.6,.12),5.1,13.9,.7,1.5)],{ink:STONE,kind:ASHLAR,thick:.55,back:13})
    const e=F([-8.95,29.7],[-8.05,20.2]);stair(e.part(0,9.5,.12),9.6,10,16,8,[...pane(e.part(0,9.5,.12),4.75,11.4,.6,1.2,{n:2,gap:.14})],{ink:CREAM,kind:PLASTER,thick:.5,back:9.8})
    {const [x,z]=[-15.43,30.98],r=2,o=[],R=drum(x,z,r,[[200,1],[245,1],[290,1],[165,1]],24);for(const t of [200,245,290,165])for(const y of [2.6,6.4,10.2])o.push([side(x,z,r,t,1).at(.5),y+(t-200)/90,'rect',.6,1.3,.25,'pane']);u({ink:STONE,kind:ASHLAR},()=>k.solid(R,-2,14,{openings:o}));loose(TRIM,PLAIN,()=>{for(const y of [4.9,8.8,13.8])k.cone(x,z,r+.16,r+.16,y,y+.25,24)});loose(GREEN,SLATE,()=>{k.cone(x,z,2.4,2,14,14.7,20);k.cone(x,z,2,1.5,14.7,15.9,20);k.cone(x,z,1.5,.6,15.9,16.9,20);k.cone(x,z,.6,.08,16.9,18.3,20)});finial(x,18.3,z,.9)}
    {const [x,z]=[-5.89,30.87],r=1.64,o=[90,50,130].flatMap(t=>[3,6.6,10.4].map(y=>[side(x,z,r,t,.9).at(.45),y,'rect',.5,1.1,.25,'pane']));u({ink:STONE,kind:ASHLAR},()=>k.solid(drum(x,z,r,[[90,.9],[50,.9],[130,.9]],24),-2,13,{openings:o}));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.15,r+.15,12.8,13.05,24));loose(RED,TILES,()=>k.cone(x,z,2.05,.08,12.95,17,24));finial(x,17,z,.8)}
    m.sheds(F([-5.6,40],[-5.2,35.8]),9.6,18.6,6,[[1.2,12.2],[3.2,12.2]],{w:1.2,h:.9});for(const [x,z,y] of [[-12.4,36.6,19.8],[-10.6,38.4,19.8],[-19.6,24.6,16.4],[-27,23.4,14],[-13,24.8,16.4]])chimney(x,z,95,y-3,y,{l:1.1,w:.7,flues:2,ink:'#b0a48c'})
    m.sheds(F([-35.2,6.8],[-13.7,11.8]),11.5,14.3,2.7,[[4,12],[9,12],[14.5,12]],{w:.8,h:.5});m.sheds(F([-22.7,19],[-32.9,18.1]),9.7,12.6,4.5,[[2,10.4],[7.4,10.4]],{w:.8,h:.6})
    // The way in: gate with battlements and two little houses with pointed roofs.
    const g=F([-39.6,10.2],[-39.9,17.6]);void g;const G=F([-39.35,8.6],[-39.7,17.6]);u({ink:STONE,kind:RUBBLE},()=>{const f=F([-39.7,8.4],[-40,17.8]);void f;const w=F([-40,9],[-40.3,17.8]);k.solid([w.at(0),w.at(w.long),w.at(w.long,-1.2),w.at(0,-1.2)],-3,7,{openings:[[w.at(4.2),1.4,'round',2.7,3.4,1.1,'door']]});k.parapet([w.at(0,-.5),w.at(w.long,-.5)],6.95,{closed:false,thick:.6,breast:.4,high:.7,merlon:.95,gap:.6,loops:false})
      // The barbican before the Knights' House.
      const out=[[-40.6,18],[-43.4,18.6],[-44.4,25.4],[-41.6,26.2],[-40.2,32.6]];k.solid([...out,[-37,32],[-36,18.4]],-4,5.4,{top:['#a79c8a',PAVING]});k.parapet(out.slice().reverse(),5.35,{closed:false,thick:.55,breast:.5,high:.8,merlon:1.1,gap:.7,loops:false});k.parapet(out,5.35,{closed:false,thick:.55,breast:.5,high:.8,merlon:1.1,gap:.7,loops:false})});void G
    loose(TRIM,PLAIN,()=>{const w=F([-40,9],[-40.3,17.8]);arch(w,4.2,1.4,3.45,1.4,.4,.14,12);block(w,3.6,4.8,5.5,6.6,.12)})
    for(const [x,z,r,y] of [[-35.6,18.7,1.15,9.8],[-31.6,28.4,1.1,10.6]]){const f=frame(x,z,95);u({ink:CREAM,kind:PLASTER,loose:true},()=>k.box(f,r*2,r*2,y-2.4,y+.9));loose('#3a3532',DARK,()=>{for(let i=0;i<4;i++){const q=side(x,z,r,95+i*90,.6);k.quad(...[[.1,y-.4],[.5,y-.4],[.5,y+.5],[.1,y+.5]].map(([a,v])=>spot(q,a,.03,v)))}});loose(BROWN,TILES,()=>k.roof(f,r*2,r*2,y+.9,2.3,{hip:r,over:.35}));finial(x,y+3.3,z,.7)}
    // The Eugenia Bastion: battlements around the grey roof, two turrets with pointed caps.
    const top=[[-41.4,40.6],[-34.2,40.7],[-31.6,36.8],[-34.9,32.1],[-40.2,33.1],[-40.8,36.4]];u({ink:STONE,kind:RUBBLE},()=>k.parapet(top.slice().reverse(),7.7,{thick:.5,breast:.7,high:.8,merlon:1.05,gap:.65,loops:false}));loose(TRIM,PLAIN,()=>{for(let i=0;i<top.length;i++){const f=F(top[i],top[(i+1)%top.length]);block(f,0,f.long,6,6.25,.12);block(f,0,f.long,3.4,3.6,.12)}})
    loose(RED,TILES,()=>{for(let i=0;i<top.length;i++){const f=F(top[i],top[(i+1)%top.length]);k.quad(spot(f,-.1,.5,5.75),spot(f,f.long+.1,.5,5.75),spot(f,f.long+.1,0,6.1),spot(f,-.1,0,6.1))}});for(const [x,z] of [[-40.6,40],[-40.4,33.6]]){u({ink:STONE,kind:RUBBLE,loose:true},()=>k.solid(arc(x,z,1,0,360,6),6,10.6));loose('#8d989c',SLATE,()=>k.cone(x,z,1.25,.05,10.6,13.8,6));finial(x,13.8,z,.7)}
    // The half-round bastion in the south wall, and the turret of the Maria Bastion.
    u({ink:STONE,kind:RUBBLE},()=>{const a=arc(12.27,40.67,2.55,75,285,14);k.solid(a,6.6,7.2);k.parapet(a,7.2,{thick:.4,breast:.4,high:.6,merlon:.8,gap:.5,loops:false,closed:false})});loose(RED,TILES,()=>k.roof(frame(6.6,40.6,93),4.4,7.6,6.2,2.4,{hip:.1,over:.3}));u({ink:STONE,kind:RUBBLE},()=>k.solid([[2.9,38.7],[10.2,38.3],[10.4,42.4],[3,42.8]],-3,6.3))
    {const [x,z]=[50,46];u({ink:'#cfc4aa',kind:PLAIN,loose:true},()=>{k.cone(x,z,.25,.95,6,7.8,12);k.cone(x,z,.95,.95,7.8,11.6,12);k.cone(x,z,1.08,1.08,11.4,11.65,12)});hat(x,z,.95,11.6,3.8,'#6b7a76')
      loose(TRIM,PLAIN,()=>{for(const f of [F([50.3,45.5],[55.3,46.3]),F([47.9,38.5],[50.3,45.5])]){for(let c=.5;c<f.long-.2;c+=.95){arch(f,c,5.2,5.5,.36,.18,.35,6);block(f,c+.4,c+.55,5.1,5.9,.35)}block(f,0,f.long,5.9,6.15,.42)}});loose(RED,TILES,()=>{for(const f of [F([50.3,45.5],[55.3,46.3]),F([47.9,38.5],[50.3,45.5])])k.quad(spot(f,0,.5,6.1),spot(f,f.long,.5,6.1),spot(f,f.long,0,6.6),spot(f,0,0,6.6))})}
    // Walls with their caps of red tiles.
    red([[-33.6,40.8],[-24,40.5],[-15.2,40.5]],-1.5,2.6);red([[-5.6,40.6],[2.9,39.9]],1.5,5);red([[12.6,39.7],[17.2,40],[18.2,42.8],[23,43.3],[34,43.4],[47.6,43.2]],2.5,5.6);red([[56.6,44.6],[59.6,43.6]],3,5.6)
    red([[-13.7,-7.6],[-7.2,-6],[-4.2,-11.2],[-1.4,-16.4],[-2.2,-22]],-2,.6);red([[-20.4,-8.8],[-13.7,-7.6]],-2,.6);red([[-20.4,-8.8],[-20.6,-1.6]],-2,.4,{coat:false})
  }
  function garden(){
    // Hedges, trimmed shrubs, lanterns; the memorial to Hauff stands under the trees to the east.
    const hedge=(path,h=1.3,w=1)=>loose('#4c6636',LEAVES,()=>{for(let i=1;i<path.length;i++){const f=F(path[i-1],path[i]),n=Math.max(1,Math.round(f.long/2));for(let j=0;j<n;j++){const g=f.part(f.long*j/n,f.long*(j+1)/n),[x,z]=g.at(g.long/2),y=ground(x,z);k.solid([g.at(0,w/2),g.at(g.long,w/2),g.at(g.long,-w/2),g.at(0,-w/2)],y-.4,y+h)}}})
    hedge([[-2.6,28],[-3,16],[-1.6,15.2],[12,16],[27,17.2]]);hedge([[26.4,18.6],[25.6,27]]);hedge([[-19.6,2],[-11.8,2.4]],1.1,.8)
    for(const [x,z,h] of [[5.6,22.8,3.2],[11.6,23.2,3.2],[-4.6,31,1.6]])loose('#6d8a43',LEAVES,()=>{const y=ground(x,z);k.cone(x,z,h*.28,h*.42,y-.1,y+h*.35,10);k.cone(x,z,h*.42,h*.3,y+h*.35,y+h*.7,10);k.cone(x,z,h*.3,.05,y+h*.7,y+h,10)})
    for(const [x,z] of [[-20,14],[-6,14.2],[16,19],[32,18]]){const y=ground(x,z);loose('#33363a',IRON,()=>k.cone(x,z,.06,.05,y-.2,y+3.2,6));loose('#efe9d8',PLAIN,()=>k.cone(x,z,.12,.2,y+3.2,y+3.6,6))}
  }
}

export const castle=surveyed({
  id:'lichtenstein',name:['Lichtenstein Castle','Schloss Lichtenstein'],place:['Germany','Deutschland'],spot:[9.25811,48.40645],zero:810,survey:110,reach:110,office:'bw',
  look:{wall:[STONE,ASHLAR],roof:[BROWN,TILES],trim:TRIM,windows:null,eaves:.3,finial:0,chimneys:false,flat:['#a79c8a',PLAIN],openings,parts:[
    ...[[3,-26],[1.3,-29.2],[17,-17],[18,-13],[7.4,-16.8],[-16.4,-2.6],[-42,-6.2],[84.9,18.9],[80.8,16],[80.3,20.4],[87.7,22.8],[85.3,15],[-15.4,31],[-5.9,30.9],[14.5,19.9],[59,36.7]].map(([x,z])=>[x,z,{skip:true}]),
    [-30,-2.5,{wall:[CREAM,ASHLAR],roof:[RED,TILES]}],[-33.6,-7.8,{wall:[CREAM,ASHLAR],roof:[RED,TILES]}],[-37,-8.4,{wall:[CREAM,ASHLAR],roof:[RED,TILES]}],[-22,2,{wall:[CREAM,ASHLAR],roof:[RED,TILES]}],[-24,7,{wall:[CREAM,PLASTER]}],[-14,24,{wall:[CREAM,PLASTER]}],[-30,23,{wall:[CREAM,PLASTER],roof:['#8f4a3a',TILES]}],[-31,33.6,{roof:[RED,TILES]}],[52,42,{roof:[RED,TILES]}],[54,41,{roof:[RED,TILES]}],[-36,12,{roof:[RED,TILES]}],[-37,38,{roof:['#8d989c',SLATE]}],[-37.5,34.6,{roof:['#8d989c',SLATE]}]
  ]},more,
  level:[[[[-4,-27],[-3,-33],[4.4,-36.6],[10,-32],[17.5,-26.5],[11,-20]],(x,z,natural)=>Math.max(natural,2.4)],[[[-5,-28],[-6,-36],[5,-41],[13,-35],[21,-27],[11,-20]],(x,z,natural)=>Math.max(natural,-8)]],
  woods:[900,.12],mini:{view:[[6,8,-14],215,16,120],foot:-6},
  about:['Tower, main house, gate, drawbridge, Mathilda Tower and Augusta Bastion are drawn by hand after photographs, on the outlines and heights of the official 3D survey of today. The other houses keep the measured walls and roofs. Windows that no photograph shows, small heights and the walls of the garden are estimated, and the rock is rounder than in nature. The inside is not shown.','Turm, Hauptbau, Tor, Zugbrücke, Mathildenturm und Augustenbastion sind von Hand nach Fotografien gezeichnet, auf den Umrissen und Höhen der amtlichen 3D-Vermessung von heute. Die übrigen Häuser behalten die gemessenen Mauern und Dächer. Fenster, die kein Foto zeigt, kleine Höhen und die Gartenmauern sind geschätzt, und der Fels ist runder als in Wirklichkeit. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The castle of 1842 on its rock, with the outworks of 1857 and the Princes’ House of 1901.','Das Schloss von 1842 auf seinem Felsen, mit den Vorwerken von 1857 und dem Fürstenbau von 1901.']]],
  home:[[6,15,-14],124,12,84],
  sights:[[['Drawbridge','Zugbrücke'],[17,11,-9],138,10,34],[['From the meadow','Von der Wiese'],[8,15,-17],200,3,46],[['From the valley','Aus dem Tal'],[8,8,-20],40,-4,70],[['Bay and gable','Erker und Giebel'],[1,14,-28],310,14,42],[['Outer castle','Vorburg'],[-22,8,14],248,30,82],[['Augusta Bastion','Augustenbastion'],[84,11,19],262,16,44]],
  story:[['Knights of Lichtenstein lived near this place from the 12th century. Their castle was destroyed and built again several times in the wars with the town of Reutlingen and with Württemberg, which held it from the end of the 14th century. Later a forester lived in it, and in 1802 its upper part gave way to a timber-framed lodge.','Ritter von Lichtenstein lebten hier seit dem 12. Jahrhundert. Ihre Burg wurde in den Kriegen mit der Stadt Reutlingen und mit Württemberg mehrmals zerstört und wieder aufgebaut, seit dem Ende des 14. Jahrhunderts war sie württembergisch. Später wohnte ein Förster darin, und 1802 wich der obere Teil einem Fachwerkhaus.'],
    ['In 1826 Wilhelm Hauff published his novel Lichtenstein, in which Duke Ulrich hides in the caves near the castle in 1519. Count William of Württemberg read it, bought the place in 1837 and built the castle of the book from 1840 to 1842. The outworks were finished in 1857. His descendants, the Dukes of Urach, still own it.','1826 erschien Wilhelm Hauffs Roman Lichtenstein, in dem sich Herzog Ulrich 1519 in den Höhlen bei der Burg versteckt. Graf Wilhelm von Württemberg las ihn, erwarb 1837 den Platz und baute von 1840 bis 1842 die Burg aus dem Buch. Die Vorwerke waren 1857 fertig. Seinen Nachkommen, den Herzögen von Urach, gehört sie bis heute.']],
  sources:[['Lichtenstein Castle: chronology','https://schloss-lichtenstein.de/en/history/chronology']]
})
