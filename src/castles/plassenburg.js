import {surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,at as inFrame,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// The roofs are the measured ones. The walls of the upper castle, the arcades, gables, towers and Christian's Tower are drawn by hand after photographs.
const STONE='#c2ab95',RED='#b89584',TRIM='#aa9080',DARK='#8f7667',WARM='#d39a77',NEW='#cf8a69',OLD='#b27d69',LEAD='#4e5358',GREEN='#7ba394',FRAME='#7a4038',EARTHEN='#a09181'
const NW=[[-95.9,6.6],[-94.8,1.5],[-100.3,-.4],[-101.4,5.4]],SW=[[-102.7,41.3],[-101.5,35.6],[-107.2,34.6],[-108.4,40.3]],SE=[[-57.4,66.5],[-49,60.9],[-55.1,58.8],[-51.1,68.8]],NE=[[-40.5,14.1],[-36.4,15.9],[-35.1,11.4],[-39.5,10.4]]
const plain={windows:null,dormers:false,chimneys:false,finial:0,eaves:0}
const mid=r=>[0,1].map(i=>r.reduce((s,p)=>s+p[i],0)/4),TOPS=[[mid(NW),4.4,36],[mid(SW),5,36.1],[mid(SE),5.2,35.8],[mid(NE),3.6,37.2]]
// Land at the foot of walls: paths from left to right as seen from outside, [x, z, foot of the wall up to here]. The survey blurs these steps to slopes.
const FEET=[
  [[-38.3,-30.6],[-61.3,-31.6,-4.7]],[[-61.8,-29.6],[-92.8,-29,-2.8]],[[-93.2,-28.7],[-94.7,-35,-2.1],[-102.7,-33.5,-2.1],[-111.2,-30.5,-2],[-109.5,-24.5,-.8],[-147.1,-.3,-.4],[-154.5,-.6,-.5],[-159.5,1.6,-1],[-165,9.9,-1.1],[-165.1,16,-1.1],[-160.6,24,-1.2],[-155.8,26.8,-1],[-150.6,27.6,-.9],[-143,25,-.7],[-140.7,23,-.6],[-120.5,34.1,-.7]],
  [[-120.7,34.5],[-103.2,44,-1.6],[-79.5,57.3,-2.6],[-73.5,60,-4.4]],[[-76.8,68.8],[-45.4,90.8,-7],[-9.4,86.8,-7.8]],
  [[-53.8,-45.3],[-104.5,-46.4,-11],[-107.2,-45.7,-12],[-151.2,-15.4,-9.7],[-162.1,-13.4,-8.4],[-169.5,-9.6,-9.5],[-175.3,-3.3,-10.2],[-179.6,5.8,-11.4],[-179.4,18.3,-12.6],[-176.6,26.5,-12.7],[-170.7,34.5,-11],[-110.4,62.3,-6.3],[-72.9,88.9,-7.4],[-49.5,103.6,-12.5],[18.9,99.3,-10.5],[53.7,107.6,-8.6],[83,88.2,-3.1]],
  [[-.5,-65.6],[-2.2,-73.1,-16.4],[-7.7,-80.4,-20],[-15.3,-85.6,-21.6],[-23.6,-87,-21.7],[-30.4,-85.9,-21.7],[-38.6,-82.4,-21.2],[-44.5,-77.9,-18.7],[-49.1,-71.7,-15],[-50.4,-66.2,-11]],
  [[19.3,.5],[14.6,12.9,-.8]],[[15.5,13.3],[1.5,50.6,1.4]],[[14.4,55.8],[54.3,63.7,2.2]],[[57.3,60.6],[82.6,63.7,1.9],[105.4,70.8,1.9]]
].flatMap(path=>path.slice(1).map((b,i)=>{const f=F(path[i],b);return [[f.at(-.6,-1.2),f.at(f.long+.6,-1.2),f.at(f.long+1.2,3.8),f.at(-1.2,3.8)],(x,z,natural)=>Math.min(b[2],natural)]}))
const steps=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))

function more(k,ground){
  const m=carpenter(k,{stone:TRIM,trim:TRIM,roof:LEAD,dark:'#3a3532',bar:'#8a7466'}),{block,loose,pane,arch,ledge,quoins,cupola,finial,figure,pillar}=m
  const wall=(f,ring,list,ink=STONE,o)=>k.using({ink,kind:ASHLAR},()=>front(k,f,ring,list,o)),flat=(f,y0,y1,list,ink,o)=>wall(f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list,ink,o),cone=([x,z],r,s,y,t,n=10)=>k.cone(x,z,r,s,y,t,n)
  const item=(name,text,draw)=>k.using({item:{name,text}},draw)
  /** Windows with a plain frame; n: lights beside each other. */
  const row=(f,y,us,w=1.1,h=1.5,{n=1,bars=[2,3],rim=.17,kind}={})=>us.flatMap(u=>pane(f,u,y,n>1?(w-(n-1)*.16)/n:w,h,{frame:rim,n,gap:.16,bars,deep:.3,kind}))
  /** A window in the back of a round niche, as in the upper storeys. */
  const niche=(f,y,us,w=1.5,h=2.5)=>us.map(u=>{loose(TRIM,PLAIN,()=>arch(f,u,y,y+h-w/2,w/2,.24,.06,9));loose('#3b444a',GLASS,()=>block(f,u-w*.36,u+w*.36,y+.2,y+h*.64,-.5,-.56));loose('#8a7466',PLAIN,()=>{block(f,u-.04,u+.04,y+.2,y+h*.64,-.46,-.5);block(f,u-w*.36,u+w*.36,y+h*.36,y+h*.4,-.46,-.5)});return [f.at(u),y,'round',w,h,.56,'wall']})
  const door=(f,u,y,w,h,{kind='round',rim=.24,back='door',deep=.45}={})=>{loose(TRIM,PLAIN,()=>kind==='round'?arch(f,u,y,y+h-w/2,w/2,rim,.1,10):(block(f,u-w/2-rim,u-w/2,y,y+h+rim,.08),block(f,u+w/2,u+w/2+rim,y,y+h+rim,.08),block(f,u-w/2,u+w/2,y+h,y+h+rim,.08)));return [[f.at(u),y,kind,w,h,deep,back]]}
  /** The back of a gable that stands higher than its roof. */
  const rear=(f,pts)=>k.using({ink:STONE,kind:ASHLAR},()=>k.plate(f.frame(0,-.4),pts,[],.3))
  const pipes=(f,us,y0,y1)=>loose('#5d6963',IRON,()=>{for(const u of us)block(f,u-.09,u+.09,y0,y1,.2,.02)})
  const gutter=(f,a,b,y,out=.45)=>loose('#6b6a60',PLAIN,()=>{block(f,a,b,y-.35,y-.12,out*.55);block(f,a,b,y-.12,y+.06,out)})
  /** Outline of a gable with steps: from u0 to u1, its top over c. */
  const stairs=(u0,u1,y0,c,y1,n)=>{const L=[],R=[];for(let i=0;i<n;i++){const t=i/n,s=(i+1)/n,h=y0+(y1-y0)*s;L.push([u0+(c-u0)*t*.96,y0+(y1-y0)*t],[u0+(c-u0)*t*.96,h]);R.unshift([u1+(c-u1)*t*.96,h],[u1+(c-u1)*t*.96,y0+(y1-y0)*t])}return [L,R]}
  const coped=(f,pts)=>loose(TRIM,PLAIN,()=>{pts.forEach((p,i)=>{const q=pts[i+1];if(!q||Math.abs(p[1]-q[1])>.05)return;block(f,Math.min(p[0],q[0])-.16,Math.max(p[0],q[0])+.16,p[1]-.02,p[1]+.18,.16,-.5)})})

  item(['Upper castle','Hochburg'],['Four wings around the Beautiful Court, rebuilt from 1559 after the fire of 1554 by Caspar Vischer. The south side towards the valley is a bare wall of defence, the other sides have large windows.','Vier Flügel um den Schönen Hof, nach dem Brand von 1554 ab 1559 von Caspar Vischer neu gebaut. Die Südseite zum Tal ist eine kahle Wehrmauer, die anderen Seiten haben große Fenster.'],()=>{
    // West front with the entrance.
    {
      const f=F([-110.5,-15.1],[-120.7,34.5]),us=[3.9,9.9,16.7,22.6,28.6,34.6,40.6,46.4],twin={n:2,bars:[2,3]},list=[...row(f,24.6,us,2.1,2.1,twin),...row(f,19.9,us,2.1,2.1,twin),...row(f,15.1,[3.9,9.9,22.6,28.6,34.6],2,1.9,twin),...row(f,11.7,[9.9,22.6,34.8],.6,.6,{bars:[2,2],rim:.12}),...row(f,13.6,[45.2],.5,.6,{bars:null}),[f.at(40.6),11.2,'round',2.9,3.8,6.8,'open']]
      flat(f,6,28.45,list);gutter(f,0,f.long,28.45);pipes(f,[.3,f.long-.3],10.5,28.2);gate(f,40.6,11.2)
    }
    // South: gable of the west wing, bare wall, gable of the east wing, armoury.
    {
      const f=F([-120.7,34.5],[-103.2,44]),L=f.long,[l,r]=[[[0,28.4],[3.2,31.4],[3.2,32.4],[5.2,32.6],[6.2,34.2],[7.4,34.4],[8.6,36.4],[9.4,37.3]],[[10.4,37.3],[11.2,36.2],[L-3,33],[L,28.2]]]
      wall(f,[[0,-3],[L,-3],...r.slice().reverse(),...l.slice().reverse()],[...row(f,29.4,[3.6,4.8,6],.75,1.2),...row(f,32.9,[6.9,8.6],.6,.9),...row(f,21.6,[9.8],.55,1.6,{bars:[1,3]}),...row(f,17.2,[3.3],.8,1.1),...row(f,14.1,[2,9.8],.75,.9),...row(f,21.2,[2],.4,.4,{bars:null}),...row(f,24.6,[14.6],.35,.7,{bars:null}),...row(f,18.6,[14.4],.35,.6,{bars:null})],'#ccb394')
      rear(f,[[0,28.4],...l,...r]);coped(f,[[3.2,32.4],[5.2,32.4]]);loose(TRIM,PLAIN,()=>{for(const [a,b] of [[l[0],l[1]],[l[3],l[4]],[l[5],l[7]],[r[0],r[2]],[r[2],r[3]]])k.beam(spot(f,...[a[0],-.1,a[1]+.1]),spot(f,...[b[0],-.1,b[1]+.1]),.6,.24);ledge(f,0,L-4,28.35,.18,.2);ledge(f,3,13,32.35,.18,.2);k.beam(spot(f,2.4,0,31.5),spot(f,1.6,0,32.4),.5,.5)})
      const c=F([-103.2,44],[-79.5,57.3]),d=F([-79.5,57.3],[-57.6,66.4]);let long=0
      for(const [w,slit,big,p] of [[c,[4,13.4,23.6],[5.4,16.4],[12]],[d,[8.6,20],[1.6,15.4],[7.2]]]){const s=slit.filter(u=>u<w.long-1),y=w===c?26.7:27.3;flat(w,-6,y,[...row(w,23.9,s,.4,.8,{bars:null,rim:.14}),...row(w,20.2,s,.45,.6,{bars:null,rim:.12}),...big.map(u=>[w.at(u),12.6,'rect',1.7,1.5,1,'dark'])],'#ccb394');gutter(w,0,w.long,y,.4);pipes(w,p,-4,y);long+=w.long}
      loose(DARK,PLAIN,()=>{for(const [w,u] of [[c,5.4],[c,16.4],[d,1.6],[d,15.4]]){block(w,u-1.1,u+1.1,14.1,14.4,.05);block(w,u-1.1,u+1.1,12.3,12.6,.08)}})
    }
    {
      const f=F([-57.4,66.4],[-40.9,72.5]),L=f.long,c=12.6,ring=[[6.4,-5],[L,-5],[L,28.1],[L-.4,28.9],[L-1.4,29.4],[L-1.9,30.6],[L-1.9,31.6],[L-2.6,32],[c+1.5,33.9],[c+.9,35.1],[c-.9,35.1],[c-1.5,33.9],[c-3.1,32],[c-3.6,31.6],[c-3.6,30.8],[6.4,30.8]],us=[9.6,13.9]
      wall(f,ring,[...row(f,24.4,us,1.35,2.2),...row(f,29.3,[c-1.7,c+1.7],.8,1),...row(f,32.5,[c-.6,c+.6],.4,.6,{bars:null}),...row(f,18.6,us,1,1.8),...row(f,13,us,.8,1),...row(f,7.6,us,.8,1.6)],'#ccb394')
      rear(f,ring.slice(2,-1));loose(TRIM,PLAIN,()=>{ledge(f,c-3.8,L-1.7,28.2,.2,.22);ledge(f,c-3.8,L-1.7,31.6,.22,.28);for(const a of [-2.7,-1,1,2.7])if(c+a<L-2)block(f,c+a-.14,c+a+.14,28.4,31.6,.14);for(const s of [-1,1]){arch(f,c+s*2.4,32.5,32.5,.3,.26,.14,9,0,360);k.beam(spot(f,c+s*3.1,0,32),spot(f,c+s*1.4,0,34),.45,.3);k.beam(spot(f,c+s*1.4,0,34),spot(f,c+s*.8,0,35.1),.45,.3)}arch(f,L-.8,29.2,29.2,.35,.28,.14,9,0,360);arch(f,c,34.6,35.1,.75,.25,.16,8)})
      loose('#b69c80',PLAIN,()=>ledge(f,6.4,L,16.2,.12,.08));pipes(f,[L-.1],-4,28)
    }
    {
      const f=F([-40.9,72.5],[3.6,77.6]),us=[2.4,7,14.2,20.8,25.6,30.6,36],L=f.long
      item(['Armoury','Arsenalbau'],['Built for the weapons of the margraves. The windows of the upper floor stand in round niches.','Für die Waffen der Markgrafen gebaut. Die Fenster des Obergeschosses stehen in runden Nischen.'],()=>{
        flat(f,-5,28.1,[...row(f,24.5,us,1.4,2),...niche(f,20.1,us),...row(f,16.5,us,1,1.1),...row(f,12,us,1,1.2),...row(f,7.6,us,1.05,1.7),...row(f,3.1,us.filter((_,i)=>i!==4),1.05,1.7),...door(f,25.6,1.6,2.2,3)],'#c9ae92');gutter(f,0,L,28.1);pipes(f,[33.4],-3,28);loose(TRIM,PLAIN,()=>{for(const u of us)block(f,u-1.05,u+1.05,19.85,20.05,.14)})
        const e=F([3.6,77.6],[7.7,62.5]),b=e.long,c=b/2,es=[3.2,7.9,12.6];wall(e,[[0,-5],[b,-5],[b,28.2],[c,35.9],[0,28.2]],[...row(e,24.5,es,1.25,1.9),...niche(e,20.1,es,1.45,2.3),...row(e,16.5,es,1.1,1.2),...row(e,12.4,es,1.1,1.2),...row(e,8.1,es,1.1,1.4),...row(e,7.9,[c],.1,.1).slice(1),...row(e,4.4,es,1,1),...row(e,31,[c],.7,.7,{bars:[2,2]})]);loose(TRIM,PLAIN,()=>{ledge(e,0,b,7.2,.2,.18);for(const [a,q] of [[0,c],[b,c]])k.beam(spot(e,a,-.15,28.4),spot(e,q,-.15,36.1),.6,.26);block(e,7.9-.8,7.9+.8,7.7,7.9,.5)})
        const n=F([7.7,62.5],[-36,57]),N=n.long,ns=[8.6,15.2,20.6,26.2,32,37.2];flat(n,-1,28,[...row(n,23.3,ns,1.4,2.2),...niche(n,18.4,ns,1.6,2.9),...row(n,15,ns.slice(1),1.05,1.25),...row(n,10.5,ns.slice(1),1.05,1.25),...row(n,6,ns.slice(1),1.2,2),...row(n,1.7,[15.2,32,37.2],1.1,1.8),...door(n,20.6,.95,3,3.1),...door(n,26.2,.95,2.7,2.5)],'#bda28d');gutter(n,0,N,28);pipes(n,[13.4,N-.4],1,27.8);loose(TRIM,PLAIN,()=>{for(const u of ns)block(n,u-1.05,u+1.05,18.1,18.35,.16)})
        lucarne(n,20.6,28,.2)
      })
    }
    // East wing towards the lower ward, on its sloping foot.
    {
      const f=F([-36,57],[-21.1,4.1]),L=f.long,us=[6,10.4,14.8,19.2,23.6,28,32.4,36.8,41.2,45.6,50];flat(f,9,28.4,[...row(f,24,us,1.9,2.1,{n:2}),...niche(f,17.8,us,1.5,2.7)],'#b69c89');gutter(f,0,L,28.4);lucarne(f,36,28.4,.2)
      k.using({ink:'#867466',kind:RUBBLE},()=>{const lean=3.4;k.quad(spot(f,1.5,lean,1.2),spot(f,L,lean,-1.4),spot(f,L,0,13.8),spot(f,0,0,13.8));k.polygon([spot(f,L,lean,-1.4),spot(f,L,-1,-1.4),spot(f,L,-1,13.8),spot(f,L,0,13.8)])});loose(TRIM,PLAIN,()=>ledge(f,0,L,13.8,.3,.22))
    }
    // North front with the gables of the west and east wings.
    {
      const f=F([-21.1,4.1],[-110.2,-15.3]),L=f.long,g=[0,11.4,6.1],h=[L-19,L,L-9.3],[a,b]=stairs(g[0],g[1],28.6,g[2],35.4,6),[c,d]=stairs(h[0],h[1],28.4,h[2],37.8,7),us=[...steps(3,8.6,2),...steps(15.4,68.6,12),...steps(L-15.6,L-3.6,3)]
      wall(f,[[0,2],[L,2],...d.slice().reverse(),...c.slice().reverse(),...b.slice().reverse(),...a.slice().reverse()],[...row(f,24.2,us,1.9,2,{n:2}),...row(f,19,us.filter((_,i)=>i%4!==3),1.8,1.9,{n:2}),...row(f,13.9,us.filter((_,i)=>i%3===1),.8,1),...row(f,29.3,[4,8.2],.8,1),...row(f,31.8,[6.1],.7,.9),...row(f,29.3,steps(L-14.6,L-4,4),.9,1.1),...row(f,32.1,steps(L-12,L-6.6,3),.8,.9),...row(f,34.6,[L-9.3],.7,.8)],'#b69c89')
      rear(f,[[g[0],27],[g[1],27],...b.slice().reverse(),...a.slice().reverse()]);rear(f,[[h[0],27],[h[1],27],...d.slice().reverse(),...c.slice().reverse()]);coped(f,a);coped(f,b);coped(f,c);coped(f,d);loose(TRIM,PLAIN,()=>{for(const y of [28.5,31.2,33.8])block(f,h[0]+(y-28)*.95,h[1]-(y-28)*.95,y-.12,y+.12,.14);for(const y of [28.7,31.1])block(f,g[0]+(y-28)*.8,g[1]-(y-28)*.75,y-.12,y+.12,.14);for(const u of steps(L-14,L-4.6,5))block(f,u-.12,u+.12,28.6,31.1,.1)});gutter(f,g[1],h[0],28.4);pipes(f,[g[1]+.3,40,h[0]-.3],8,28.2)
    }
    eyes()
  })
  court();towers();lower();walls()

  /** The two gates of the west wing, with the arms of the margrave and two figures. */
  function gate(f,u,y,ink=TRIM){
    loose(ink,PLAIN,()=>{arch(f,u,y,y+2.35,1.45,.42,.2,14);for(const s of [-1,1]){block(f,u+s*2.25-.32,u+s*2.25+.32,y,y+4.1,.26);block(f,u+s*2.25-.4,u+s*2.25+.4,y,y+.7,.34);block(f,u+s*2.25-.4,u+s*2.25+.4,y+3.85,y+4.15,.36);for(let i=0;i<6;i++)block(f,u+s*2.25-.15,u+s*2.25+.15,y+.95+i*.48,y+1.25+i*.48,.33)}block(f,u-2.9,u+2.9,y+4.2,y+4.5,.42);block(f,u-3.05,u+3.05,y+4.5,y+4.65,.55)
      for(const s of [-1,1])block(f,u+s*1.05-.18,u+s*1.05+.18,y+4.65,y+7,.26);block(f,u-1.4,u+1.4,y+7,y+7.25,.4);k.polygon([spot(f,u-1.3,.2,y+7.25),spot(f,u+1.3,.2,y+7.25),spot(f,u,.2,y+8.3)]);for(const s of [-1,1])k.beam(spot(f,u+s*1.45,.22,y+7.3),spot(f,u,.22,y+8.5),.3,.2);for(const s of [-1,1])for(let i=0;i<4;i++)arch(f,u+s*(.3+i*.42),y+8.6-i*.32,y+8.6-i*.32,.1,.14,.3,6,0,360)
      block(f,u-.55,u+.55,y+4.9,y+6,.36);block(f,u-.3,u+.3,y+6,y+6.7,.4);for(const s of [-1,1])for(let i=0;i<5;i++)arch(f,u+s*(.5+Math.sin(i)*.16),y+5+i*.4,y+5+i*.4,.06,.12,.36,6,0,360)});for(const s of [-1,1]){figure(...spot(f,u+s*2,.34,y+4.65),1.8,{ink,turn:f.turn,n:6});loose(ink,PLAIN,()=>k.beam(spot(f,u+s*2.4,.3,y+4.75),spot(f,u+s*2.85,.3,y+5.6),.4,.45))}
  }
  /** A gabled house for a hoist on the eaves. */
  function lucarne(f,u,y,o){
    wall(shift(f,o),[[u-2.4,y-.6],[u+2.4,y-.6],[u+2.4,y+2.9],[u+1.4,y+4],[u+1,y+5.6],[u+.5,y+6.3],[u-.5,y+6.3],[u-1,y+5.6],[u-1.4,y+4],[u-2.4,y+2.9]],[...row(shift(f,o),y+.4,[u],.85,1.5,{bars:[2,1]}),...row(shift(f,o),y+3.5,[u],.8,1.3,{bars:[2,1]})])
    loose(TRIM,PLAIN,()=>{ledge(f,u-2.5,u+2.5,y-.3,.2,o+.15);ledge(f,u-2.6,u+2.6,y+2.9,.22,o+.2);ledge(f,u-1.2,u+1.2,y+5.5,.18,o+.18);for(const s of [-1,1]){arch(f,u+s*2.35,y+3.3,y+3.3,.12,.26,o+.12,8,0,360);arch(f,u+s*.95,y+6,y+6,.1,.22,o+.12,8,0,360);k.beam(spot(f,u+s*2.2,o,y+3.1),spot(f,u+s*1.05,o,y+5.3),.4,.25);arch(f,u+s*1.5,y+1.5,y+1.5,.2,.14,o+.06,8,0,360)}arch(f,u,y+6.3,y+6.3,.45,.22,o+.12,8)})
    k.using({ink:STONE,kind:ASHLAR},()=>{for(const s of [-2.4,2.4]){const p=[spot(f,u+s,o,y-.6),spot(f,u+s,-3.6,y-.6),spot(f,u+s,-3.6,y+2.9),spot(f,u+s,o,y+2.9)];k.polygon(s<0?p.reverse():p)}});k.using({ink:OLD,kind:TILES},()=>{const p=(a,b,c)=>spot(f,u+a,b,c);k.quad(p(2.6,o-.3,y+2.8),p(2.6,-3.9,y+2.8),p(0,-6.6,y+6),p(0,o-.3,y+6));k.quad(p(-2.6,-3.9,y+2.8),p(-2.6,o-.3,y+2.8),p(0,o-.3,y+6),p(0,-6.6,y+6))})
  }
  function shift(f,o){return F(f.at(0,o),f.at(f.long,o))}
  /** Eyebrow windows in the roofs. */
  function eyes(){
    const eye=(f,u,o,y)=>{loose(OLD,TILES,()=>{const n=8,P=i=>{const t=i/n*2-1;return [u+t*1.7,y+.75*(Math.cos(t*Math.PI)+1)/2]};for(let i=0;i<n;i++){const [a,b]=[P(i),P(i+1)];k.quad(spot(f,a[0],o+.12,a[1]),spot(f,b[0],o+.12,b[1]),spot(f,b[0],o-1.6,y+1),spot(f,a[0],o-1.6,y+1));k.quad(spot(f,a[0],o+.12,y-.1),spot(f,b[0],o+.12,y-.1),spot(f,b[0],o+.12,b[1]),spot(f,a[0],o+.12,a[1]))}});loose('#30363a',GLASS,()=>block(f,u-.5,u+.5,y+.08,y+.42,o+.16,o))}
    const n=F([-94.8,1.5],[-40.5,14.1]),s=F([-103.2,44],[-79.5,57.3]),t=F([-79.5,57.3],[-57.6,66.4]);for(const u of [9,24,36.5,47])eye(n,u,-1.3,29.75);for(const [f,u] of [[s,9.5],[s,21],[t,10]])eye(f,u,-1.4,28)
  }
  function court(){
    item(['Beautiful Court','Schöner Hof'],['Arcades of two floors run around three sides, finished in 1569. Their parapets, pillars and arches are covered with leaves and many carved heads in round frames.','An drei Seiten laufen Arkaden in zwei Geschossen um den Hof, 1569 vollendet. Brüstungen, Pfeiler und Bögen sind mit Ranken und vielen gemeißelten Köpfen in runden Rahmen bedeckt.'],()=>{
      const G=12.85
      /** Two galleries above each other: bays from u0, n of width w; floors: height of the parapets. */
      const arcade=(f,u0,n,w,floors,eaves,vault=true)=>{
        const list=[],r=w/2-.36
        floors.forEach((y,j)=>{
          const h=(floors[j+1]??eaves+.25)-y,open=y+1.02,top=y+h-.62,spring=top-r
          for(let i=0;i<n;i++){
            const c=u0+(i+.5)*w;list.push([f.at(c),open,'round',r*2,top-open,.5,'open'])
            // Parapet with a head in a round frame between two leaves; mouldings and leaves around the arch.
            loose(TRIM,PLAIN,()=>{
              arch(f,c,y+.52,y+.52,.27,.09,.12,10,0,360);for(const s of [-1,1]){const e=c+s*w*.31;block(f,e-.36,e+.36,y+.2,y+.84,.07);block(f,e-.05,e+.05,y+.26,y+.78,.12);for(const d of [-.2,.2])for(const q of [.36,.66])arch(f,e+d,y+q,y+q,.03,.08,.11,6,0,360)}
              arch(f,c,open,spring,r-.02,.16,.09,14);arch(f,c,spring,spring,r+.2,.07,.13,14)
              for(const s of [-1,1])for(const [a,b,q] of [[.93,.84,.16],[.98,.62,.12],[.8,1,.1]])arch(f,c+s*w/2*a*.9,spring+r*b+.08,spring+r*b+.08,.03,q,.1,6,0,360)
            });loose(RED,PLAIN,()=>{const p=spot(f,c,.06,y+.38);k.cone(p[0],p[2],.1,.13,p[1],p[1]+.16,6);k.cone(p[0],p[2],.13,.04,p[1]+.16,p[1]+.3,6)})
            // Ribs of the vault and the back wall with doors.
            if(vault)loose('#b98f74',PLAIN,()=>{for(const s of [-1,1])for(const [a,b] of [[-.5,-2.6],[-2.7,-.6]])k.beam(spot(f,c+s*(w/2-.2),a,spring+.2),spot(f,c,(a+b)/2,top+.28),.14,.16)})
            if((i+j)%3!==1)loose(FRAME,PLAIN,()=>block(f,c-.5,c+.5,y+.95+(i%2?.6:0),y+2.4,-2.7,-2.8)),loose('#3b444a',GLASS,()=>block(f,c-.4,c+.4,y+1.05+(i%2?.6:0),y+2.3,-2.64,-2.72))
          }
          loose(TRIM,PLAIN,()=>{const a=u0-.12,b=u0+n*w+.12;ledge(f,a,b,y-.02,.22,.2);ledge(f,a,b,y+.92,.18,.2);for(let i=0;i<=n;i++){const c=u0+i*w;block(f,c-.2,c+.2,y+.18,y+.92,.15);block(f,c-.22,c+.22,spring-.12,spring+.12,.2);block(f,c-.17,c+.17,open,spring-.12,.1);block(f,c-.17,c+.17,spring+.12,top+.35,.12);for(let q=open+.2;q<spring-.3;q+=.36)block(f,c-.07,c+.07,q,q+.2,.16);for(let q=spring+.3;q<top+.2;q+=.36)block(f,c-.07,c+.07,q,q+.2,.18)}})
          k.using({ink:WARM,kind:PLASTER},()=>{const a=u0-.3,b=u0+n*w+.3;k.quad(spot(f,a,-2.8,y),spot(f,b,-2.8,y),spot(f,b,-2.8,y+h),spot(f,a,-2.8,y+h));k.quad(spot(f,a,-.5,top+.4),spot(f,a,-2.8,top+.4),spot(f,b,-2.8,top+.4),spot(f,b,-.5,top+.4));k.quad(spot(f,a,-.5,y),spot(f,a,-2.8,y),spot(f,a,-2.8,y+h),spot(f,a,-.5,y+h));k.quad(spot(f,b,-2.8,y),spot(f,b,-.5,y),spot(f,b,-.5,y+h),spot(f,b,-2.8,y+h))});k.using({ink:'#9a8272',kind:PAVING},()=>k.quad(spot(f,u0-.3,-.4,y+.1),spot(f,u0+n*w+.3,-.4,y+.1),spot(f,u0+n*w+.3,-2.8,y+.1),spot(f,u0-.3,-2.8,y+.1)))
        });return list
      }
      /** Deep round arches at the ground, open into the dark behind. */
      const vaults=(f,list,y=G)=>list.map(([c,w,h])=>{loose(TRIM,PLAIN,()=>arch(f,c,y,y+h-w/2,w/2,.4,.05,12));k.using({ink:'#7d675b',kind:ASHLAR},()=>{const p=(u,o,z)=>spot(f,u,o,z);k.quad(p(c-w/2-.2,-3,y),p(c+w/2+.2,-3,y),p(c+w/2+.2,-3,y+h),p(c-w/2-.2,-3,y+h))});return [f.at(c),y,'round',w,h,3,'open']})
      const W=F([-101.55,35.8],[-95.9,6.7]),S=F([-55.8,60.5],[-101.9,37.3]),E=F([-40.3,15],[-52.4,55.9])
      {
        const L=W.long,list=arcade(W,.9,8,3.48,[18.1,22.8],28.2);list.push(...row(W,13.5,[3],1.1,1.1),...row(W,15.7,[3],1.1,1.2),[W.at(8.1),12.2,'round',2.9,3.8,6,'open'],...door(W,13,G,1,2,{kind:'rect'}),...row(W,14.2,[14.6],.9,1.3),...door(W,20.2,G,2.9,2.9),...door(W,24.3,G,.9,2.1,{kind:'rect'}),...row(W,14.1,[26],.8,1.3),...door(W,28.1,G,1.05,2,{kind:'rect'}));flat(W,10,28.3,list,RED);gate(W,8.1,12.2,'#957a6b');gutter(W,0,L,28.35);pipes(W,[.35,L-.4],G,28.1);loose(TRIM,PLAIN,()=>{block(W,18.3,22.1,16,16.3,.4);block(W,18.1,22.3,16.3,16.45,.55)})
      }
      {
        const L=S.long,n=13,w=3.72,list=arcade(S,1.6,n,w,[17.9,22.1],26.4);list.push(...vaults(S,[[4.4,3.4,4.3],[10.4,4.4,4.6],[16.7,4.6,4.7],[23,4.4,4.6],[29.2,4.1,4.5],[35.2,3.8,4.4],[41,3.5,4.3],[46.6,2.9,4]]));flat(S,10,26.4,list,RED);gutter(S,0,L,26.5);pipes(S,[L-.4],G,26.3)
      }
      {
        const L=E.long,c=[0,1,2,3,4].map(i=>2.2+i*3.42),list=[...arcade(E,.45,5,3.42,[17.9,22.4],27.3),...arcade(E,20.9,6,3.46,[17.9,22.4],27.3)];list.push(...vaults(E,[...c.map(u=>[u,2.9,3.3]),[40.2,2.8,3.5]]),...door(E,21.9,G,1.2,2.3),...row(E,15.3,[27.2,30],.95,1.7,{kind:'round'}),...row(E,13.4,[27.2,30],1,1.2),...row(E,15.6,[34.9],.85,1.6,{kind:'round'}),...door(E,34.9,G,1.5,2.2));flat(E,10,27.4,list,RED);gutter(E,0,L,27.4);pipes(E,[.3,19.6,L-.3],G,27.2)
        loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(E,21.9+s*.95-.18,21.9+s*.95+.18,G,15.6,.26);block(E,20.7,23.1,15.6,15.85,.4);k.polygon([spot(E,20.7,.25,15.85),spot(E,23.1,.25,15.85),spot(E,21.9,.25,17.3)]);for(const s of [-1,1])k.beam(spot(E,21.9+s*1.25,.28,15.9),spot(E,21.9,.28,17.5),.3,.18)})
        for(const u of c.filter((_,i)=>i!==2))loose('#3a3532',PLAIN,()=>block(E,u-.4,u+.4,G+1.2,G+2.1,-2.9,-2.98))
      }
      // North side: porch over the terrace, sundial and the tall loggia.
      {
        const f=F([-94.8,1.5],[-40.5,14.1]),L=f.long,cs=[28.9,33.5,38,42.4,46.7,50.9],w=3.75,list=[...row(f,24.1,[4.6,9.2,14,18.6],2.1,2.1,{n:2}),...row(f,24.1,[29.2,33.9,38.4,42.8,47.1],2,2.1,{n:2}),...row(f,24.1,[51.4],1.8,2.1,{n:2}),...row(f,24.1,[54.6],1,2.1,{n:2,bars:[1,3]}),...cs.map(c=>[f.at(c),G,'round',w,9.1,3.4,'open']),[f.at(54.1),G,'round',2,8.4,3.4,'open'],...door(f,7.4,16.3,1.2,2.2),...door(f,18,16.3,1.2,2.2)]
        flat(f,10,28.4,list,'#bfa691');gutter(f,0,L,28.45);pipes(f,[26,L-.3],G,28.2);const back=shift(f,-3.4);flat(back,10,22.6,[...cs.flatMap((c,i)=>i===3?door(back,c,G,1.5,2.4):row(back,13.9,[c],1.5,1.5,{kind:'round',n:1,bars:[3,3]})),...row(back,18.4,cs.slice(1),1.2,1.6)],'#ab8f7e')
        k.using({ink:'#ab8f7e',kind:ASHLAR},()=>k.quad(spot(f,26.6,0,22.4),spot(f,26.6,-3.4,22.4),spot(f,L,-3.4,22.4),spot(f,L,0,22.4)))
        // Columns before the narrow piers.
        const between=cs.slice(1).map((c,i)=>(c+cs[i])/2).concat(52.95);for(const u of between){k.using({ink:'#c4a78f',kind:PLAIN},()=>{const c=f.at(u,-.05);cone(c,.62,.62,G,G+1.6,14);cone(c,.62,.52,G+1.6,G+1.8,14);cone(c,.52,.47,G+1.8,20.1,14);cone(c,.5,.66,20.1,20.45,14)});loose(TRIM,PLAIN,()=>block(f,u-.62,u+.62,20.45,20.7,.45,-.7))}
        loose(TRIM,PLAIN,()=>{for(const c of cs)arch(f,c,20.6,G+9.1-w/2,w/2,.3,.12,14);arch(f,54.1,20.2,G+7.4,1,.28,.12,10)})
        loose('#dcb88f',PLASTER,()=>block(f,21.7,25.5,21.9,27.6,.05));loose('#b98a55',PLAIN,()=>{const c=23.6;for(const [a,b,y,t] of [[-1.5,1.5,22.9,.12],[-1.5,1.5,26.2,.12],[-1.3,1.3,23.2,.05],[-1.3,1.3,26,.05]])block(f,c+a,c+b,y,y+t,.08);for(const s of [-1,1]){block(f,c+s*1.42-.12,c+s*1.42+.12,22.9,26.3,.08);block(f,c+s*1.28-.03,c+s*1.28+.03,23.2,26,.08)}for(let i=0;i<11;i++){const t=(i+1)/12*Math.PI;k.beam(spot(f,c,.08,25.8),spot(f,c+Math.cos(t)*1.25,.08,25.8-Math.sin(t)*2.4),.03,.02)}const g=steps(-1.55,1.55,9).map(t=>[c+t,26.4+.75*(1-(t/1.55)**2)]);g.slice(1).forEach((p,i)=>k.beam(spot(f,g[i][0],.08,g[i][1]),spot(f,p[0],.08,p[1]),.12,.05))});loose('#2f2b28',IRON,()=>k.beam(spot(f,23.6,.1,25.8),spot(f,24.3,.5,24.6),.05))
        const o=2.2,e=25,t=F(f.at(0,o),f.at(e,o));flat(t,10,16.4,[...door(t,11.6,G,1.4,2),[t.at(17.6),G+.7,'round',3.4,2.2,.4,'pane'],...door(t,3,G,1,2,{kind:'rect'})],'#b59e88');k.using({ink:'#8d7e70',kind:PAVING},()=>k.quad(spot(f,0,o,16.4),spot(f,e,o,16.4),spot(f,e,0,16.4),spot(f,0,0,16.4)));k.using({ink:'#b59e88',kind:ASHLAR},()=>k.polygon([spot(f,e,o,10),spot(f,e,0,10),spot(f,e,0,16.4),spot(f,e,o,16.4)]))
        loose('#4f6b3a',LEAVES,()=>{for(let i=0;i<24;i++){const u=1+i;block(f,u-.55,u+.55,16.45,16.95+(i*7%5)*.06,o+.3,o-.3)}for(let i=0;i<150;i++){const u=1+(i*.618%1)*23,y=16.5-(i*.377%1)**1.6*3*(.45+.55*Math.sin(u*.5+1)**2);block(f,u-.28,u+.28,y-.22,y+.22,o+.09+(i%3)*.03,o)}});loose('#8a4640',LEAVES,()=>{for(let i=0;i<20;i++)block(f,1.4+i*1.15,1.8+i*1.15,16.8+(i%3)*.05,17.05,o+.34,o+.2);for(let i=0;i<110;i++){const u=12+(i*.618%1)*12.6,y=16.2-(i*.271%1)**1.3*2.6*(.4+.6*Math.sin(u*.7)**2);block(f,u-.24,u+.24,y-.2,y+.2,o+.13+(i%3)*.03,o)}})
        loose('#4a3a30',WOOD,()=>{for(let u=.6;u<e;u+=3.45){block(f,u-.12,u+.12,16.4,21.2,o+.1,o-.14);for(const s of [-1,1])k.beam(spot(f,u,o,20.2),spot(f,u+s*.9,o,21.1),.14)}block(f,0,e,20.95,21.2,o+.12,o-.14);block(f,0,e,17.3,17.42,o+.06,o-.06)});k.using({ink:OLD,kind:TILES},()=>{k.quad(spot(f,-.3,3.1,20.95),spot(f,e+.7,3.1,20.95),spot(f,e+.1,0,23.3),spot(f,-.3,0,23.3));k.polygon([spot(f,e+.7,3.1,20.95),spot(f,e+.7,0,21.2),spot(f,e+.1,0,23.3)])});loose('#4a3a30',WOOD,()=>k.quad(spot(f,e+.7,3.1,20.9),spot(f,-.3,3.1,20.9),spot(f,-.3,0,23.2),spot(f,e+.1,0,23.2)))
      }
      k.using({ink:'#9b9184',kind:PAVING},()=>k.polygon([[-95.9,G+.02,6.7],[-101.6,G+.02,35.8],[-101.9,G+.02,37.3],[-55.6,G+.02,60],[-52.4,G+.02,55.9],[-39.5,G+.02,11]]))
      // Round basin.
      const b=[-46.4,18.2];k.using({ink:TRIM,kind:ASHLAR},()=>{cone(b,1.4,1.4,G,G+.75,16);cone(b,1.55,1.55,G+.75,G+.95,16)})
    })
  }
  function towers(){
    const square=(R,y0,y1,list,ink=STONE)=>R.forEach((a,i)=>{const f=F(R[(i+1)%4],a);flat(f,y0,y1,list?.(f,i)||[],ink)}),bands=(R,ys,o=.22)=>loose(TRIM,PLAIN,()=>R.forEach((a,i)=>{const f=F(R[(i+1)%4],a);for(const y of ys)ledge(f,-.1,f.long+.1,y,.28,o)}))
    const around=r=>{const c=mid(r);return r.slice().sort((a,b)=>Math.atan2(a[1]-c[1],a[0]-c[0])-Math.atan2(b[1]-c[1],b[0]-c[0]))},grown=(r,o)=>{const c=mid(r);return r.map(([x,z])=>{const l=Math.hypot(x-c[0],z-c[1]);return [c[0]+(x-c[0])*(l+o)/l,c[1]+(z-c[1])*(l+o)/l]})},turn=r=>F(r[1],r[0]).turn
    /** Pyramids of slate on a square tower: [[growth over the wall, height]…]. */
    const hood=(R,list,ink=LEAD)=>k.using({ink,kind:SLATE},()=>{for(let i=1;i<list.length;i++){const a=grown(R,list[i-1][0]),b=grown(R,list[i][0]);a.forEach((_,j)=>{const q=(j+1)%4;k.quad([a[q][0],list[i-1][1],a[q][1]],[a[j][0],list[i-1][1],a[j][1]],[b[j][0],list[i][1],b[j][1]],[b[q][0],list[i][1],b[q][1]])})}k.polygon(grown(R,list[0][0]).map(([x,z])=>[x,list[0][1]-.02,z]))}),ball=([x,z],y,r=.3)=>loose('#4b4a40',IRON,()=>{k.cone(x,z,.05,r,y,y+r*.7,9);k.cone(x,z,r,r,y+r*.7,y+r*1.2,9);k.cone(x,z,r,.05,y+r*1.2,y+r*1.9,9)})
    const eight=(c,r,y0,y1,t,ink,w,h)=>{for(let i=0;i<8;i++){const f=side(...c,r,t+i*45,r*.83);loose(ink,SLATE,()=>block(f,-.02,f.long+.02,y0,y1,0,-.3));const u=f.long/2;loose('#6d7478',PLAIN,()=>arch(f,u,y0+.6,y0+.6+h-w/2,w/2,.1,.05,8));loose('#2f373c',GLASS,()=>{block(f,u-w/2,u+w/2,y0+.6,y0+.6+h-w/2,.03,-.05);arch(f,u,y0+.6+h-w/2,y0+.6+h-w/2,0,w/2,.03,8)});loose('#6d7478',PLAIN,()=>{block(f,u-.03,u+.03,y0+.6,y0+.5+h,.05);for(let q=1;q<4;q++)block(f,u-w/2,u+w/2,y0+.6+h*q/4,y0+.64+h*q/4,.05)})}}
    item(['North-west tower','Nordwestturm'],['The tallest of the four stair towers, with an onion dome.','Der höchste der vier Treppentürme, mit Zwiebelhaube.'],()=>{
      const R=around(NW),c=mid(R);square(R,10,49.4,f=>{const u=f.long/2;return [...row(f,43.9,[u-1.3,u+1.3],.75,.95,{bars:[2,2]}),...row(f,47,[u-1.3,u+1.3],.75,.95,{bars:[2,2]}),...row(f,37.6,[u],.6,.9,{bars:[2,2]}),...row(f,33.2,[u+.4],.7,1.2,{bars:[2,2]}),...row(f,29.2,[u+.4],.7,1.1,{bars:[2,2]}),...row(f,25,[u+.5],.75,1.2,{bars:[2,2]}),...row(f,21,[u+.5],.6,.9,{bars:[2,2]}),...row(f,16,[u+.3],.6,.8,{bars:[2,2]}),...door(f,u,12.85,1.2,2.1)]});bands(R,[42.4,45.7,49.1])
      hood(R,[[.75,49.35],[-.3,50.1],[-1.9,50.9]]);const t=turn(R)+22.5;cupola(...c,[[2.05,50.7],[1.75,51.2],[2.15,51.7],[2.65,52.5],[2.8,53.3],[2.55,54.1],[1.9,54.8],[1.1,55.4],[.5,56],[.16,57.2]],{turn:t,ink:LEAD});ball(c,57.1,.32);finial(c[0],57.7,c[1],2.4)
    })
    item(['South-west tower','Südwestturm'],['A walk with a railing goes around its lantern of slate.','Um seine Laterne aus Schiefer führt ein Umgang mit Geländer.'],()=>{
      const R=around(SW),c=mid(R),t=turn(R);square(R,10,36.2,f=>[...row(f,33.6,[f.long*.55],.65,.9,{bars:[2,2]}),...row(f,29.4,[f.long*.5],.5,.8,{bars:[2,2]})]);bands(R,[36],.3);k.using({ink:'#7f7568',kind:PAVING},()=>k.polygon(grown(R,.3).map(([x,z])=>[x,36.22,z]).reverse()))
      loose('#4b4038',WOOD,()=>R.forEach((a,i)=>{const f=F(R[(i+1)%4],a),L=f.long;block(f,-.1,L+.1,37.15,37.28,.16,.04);block(f,-.1,L+.1,36.45,36.53,.14,.06);for(let u=0;u<=L;u+=.24)block(f,u-.03,u+.03,36.3,37.15,.13,.07);for(let u=0;u<=L+.01;u+=L/4)block(f,u-.07,u+.07,36.2,37.3,.17,.03)}))
      eight(c,1.85,36.2,40.7,t,'#59616a',.75,2.9);loose('#5b4d43',PLAIN,()=>k.solid(arc(...c,2.45,t+22.5,t+382.5,8),40.55,40.95));cupola(...c,[[2.35,40.95],[2.2,41.6],[1.75,42.4],[1,42.95],[.25,43.2],[.1,44.1]],{turn:t+22.5,ink:'#5b646c'});ball(c,44,.28);finial(c[0],44.5,c[1],1.8)
    })
    item(['South-east tower','Südostturm'],['Under its low roof hangs a bell in an open lantern.','Unter seinem flachen Dach hängt eine Glocke in einer offenen Laterne.'],()=>{
      const R=around(SE),c=mid(R),t=turn(R);square(R,-5,35.9,f=>[...row(f,33.6,[f.long*.2,f.long*.8],.7,.9,{bars:[2,2]}),...row(f,30,[f.long*.5],1,1.4,{bars:[3,3]}),...row(f,24.6,[f.long*.7],.7,1.2,{bars:[2,2]}),...row(f,20.4,[f.long*.7],.7,1.2,{bars:[2,2]}),...f.n[1]>.8?[17.5,14.2,11.5,8.2,4].flatMap((y,i)=>row(f,y,[2.2],.6,i<4?.9:1.5,{bars:[2,2]})):[]]);bands(R,[35.7])
      hood(R,[[.6,35.85],[-1.6,36.7],[-3.3,37.6]]);const q=frame(...c,t);k.using({ink:'#59616a',kind:SLATE},()=>k.box(q,3.3,3.3,37.2,38.3));const ring=[[-1.5,-1.5],[1.5,-1.5],[1.5,1.5],[-1.5,1.5]].map(p=>inFrame(q,...p));loose('#59616a',PLAIN,()=>{ring.forEach(p=>k.box(frame(...p,t),.36,.36,38.2,40.4));ring.forEach((a,i)=>{const f=F(ring[(i+1)%4],a);block(f,1.38,1.62,38.2,40.4,.1,-.1);for(const u of [.75,2.25])arch(f,u,39.7,39.7,.52,.16,.12,8);block(f,0,3,40.2,40.55,.14,-.14);block(f,0,3,38.25,38.45,.16,-.14)})});loose('#6b6348',IRON,()=>cone(c,.5,.2,38.9,39.8,10))
      const S=[[-1.65,-1.65],[1.65,-1.65],[1.65,1.65],[-1.65,1.65]].map(p=>inFrame(q,...p));hood(around(S),[[.45,40.5],[-.9,41.1],[-1.9,41.8],[-2.25,42.6]]);ball(c,42.5,.22);finial(c[0],42.9,c[1],2)
    })
    item(['Clock tower','Uhrturm'],['Stair tower in the north-eastern corner, with a clock and a small open bell cage.','Treppenturm in der Nordostecke, mit Uhr und kleinem offenem Glockenhäuschen.'],()=>{
      const R=around(NE),c=mid(R),t=turn(R);square(R,10,40.4,f=>[...row(f,33.4,[f.long*.5],.7,1.1,{bars:[2,2]}),...row(f,39,[f.long*.18],.35,.5,{bars:null}),...row(f,29.6,[f.long*.5],.55,.8,{bars:[2,2]})]);bands(R,[40.2],.15)
      R.forEach((a,i)=>{const f=F(R[(i+1)%4],a),u=f.long*.56;loose('#e6e0d2',PLAIN,()=>block(f,u-.75,u+.75,37.7,39.3,.07));loose('#3c3833',PLAIN,()=>{for(let h=0;h<12;h++){const s=Math.sin(h*Math.PI/6),e=Math.cos(h*Math.PI/6);k.beam(spot(f,u+s*.5,.1,38.5+e*.5),spot(f,u+s*.66,.1,38.5+e*.66),.06,.03)}k.beam(spot(f,u,.11,38.5),spot(f,u+.28,.11,38.75),.06,.03);k.beam(spot(f,u,.11,38.5),spot(f,u-.1,.11,38.98),.05,.03)})})
      hood(R,[[.75,40.3],[-1,41],[-2,41.7]]);loose('#4d6d63',IRON,()=>{for(const [x,z] of grown(R,.75)){const d=[x-c[0],z-c[1]],n=Math.hypot(...d)/.8;k.beam([x,40.3,z],[x+d[0]/n,40.4,z+d[1]/n],.12)}});loose('#4b4a45',PLAIN,()=>{k.solid(arc(...c,1.05,t,t+360,8),41.2,41.7);for(const [x,z] of arc(...c,.88,t+22.5,t+382.5,8))k.cone(x,z,.08,.08,41.7,44,5);k.solid(arc(...c,1,t+22.5,t+382.5,8),43.8,44.05)});loose('#6b6348',IRON,()=>cone(c,.42,.17,42.4,43.2,10));cupola(...c,[[1.4,43.95],[.9,44.4],[.92,44.9],[.7,45.5],[.25,45.95],[.07,46.6]],{turn:t+22.5,ink:GREEN});finial(c[0],46.4,c[1],2.2)
    })
  }
  function lower(){
    item(['Christian’s Tower','Christiansturm'],['The gate tower of the lower ward, with the portal of 1607. Above the door rides Margrave Christian, beside him stand two guards.','Der Turm am unteren Hof mit dem Portal von 1607. Über der Tür reitet Markgraf Christian, neben ihm stehen zwei Wächter.'],()=>{
      const Q=[[19.3,.5],[14.6,12.9],[24.8,16.8],[29.8,5]],top=15.6
      Q.forEach((a,i)=>{const f=F(a,Q[(i+1)%4]),L=f.long;flat(f,-2.5,top,i?[]:[...row(f,3,[2.1],.9,1.5),...row(f,7.2,[2.1],.9,1.4),...row(f,11.2,[2.1],.85,1.3),...door(f,L/2,.9,2.6,3.9),[f.at(L/2),7,'round',2.7,3.9,.7,'wall']],RED);quoins(f,0,-1,top-.6,{ink:DARK,w:1,h:.55,out:.1});quoins(f,L,-1,top-.6,{ink:DARK,w:1,h:.55,out:.1});loose(TRIM,PLAIN,()=>ledge(f,0,L,top-.25,.4,.3))
        // Open floor under the roof.
        loose('#5a4536',WOOD,()=>{for(let u=.4;u<=L;u+=(L-.8)/5){block(f,u-.35,u+.35,top+.1,top+2,.05,-.6)}block(f,0,L,18.7,19.2,.15,-.4);for(let u=.4;u<=L;u+=(L-.8)/5){block(f,u-.14,u+.14,top+2,18.7,-.1,-.38);for(const s of [-1,1])k.beam(spot(f,u,-.2,17.8),spot(f,Math.min(L,Math.max(0,u+s*.8)),-.2,18.7),.14)}});k.using({ink:RED,kind:ASHLAR},()=>block(f,0,L,top,top+.95,0,-.4))})
      k.using({ink:'#7f7568',kind:PAVING},()=>k.polygon(Q.map(([x,z])=>[x,top,z])));loose('#5a4536',WOOD,()=>k.polygon(Q.map(([x,z])=>[x,19.2,z]).reverse()))
      const f=F(Q[0],Q[1]),c=f.long/2,ink=TRIM
      loose(ink,PLAIN,()=>{
        for(let i=0;i<4;i++)block(f,c-3.6+i*.2,c+3.6-i*.2,-1+i*.42,-.55+i*.42,2.2-i*.4);arch(f,c,.7,3.5,1.32,.55,.25,12)
        for(const s of [-1,1]){for(const a of [2.1,3.05]){block(f,c+s*a-.36,c+s*a+.36,.6,1.8,1.2);pillar(f,c+s*a,.78,.27,1.8,5.1,{ink});for(const y of [2.6,3.4,4.2])cone(f.at(c+s*a,.78),.34,.34,y,y+.28,10)}block(f,c+s*2.58-1,c+s*2.58+1,5.1,5.4,1.25);block(f,c+s*2.58-1,c+s*2.58+1,5.4,6.2,1.1);block(f,c+s*2.58-1.15,c+s*2.58+1.15,6.2,6.5,1.35)}block(f,c-1.6,c+1.6,5.1,6.2,.5);block(f,c-1.6,c+1.6,6.2,6.5,.7)
        // Upper storey: rider in the middle, guards beside him.
        arch(f,c,6.6,9.55,1.35,.45,.4,12);for(const s of [-1,1]){for(let y=6.6;y<9.6;y+=.62)block(f,c+s*1.62-.32,c+s*1.62+.32,y,y+.5,.5);arch(f,c+s*2.65,6.6,8.7,.55,.24,.3,9);block(f,c+s*2.65-1,c+s*2.65+1,9.5,9.85,.6);for(const e of [-1,1])k.beam(spot(f,c+s*2.65+e*.95,.35,9.9),spot(f,c+s*2.65+e*.25,.35,10.4),.4,.2);const o=f.at(c+s*2.65,.3);cone(o,.28,.05,10.2,12.2,4);block(f,c+s*2.65-.3,c+s*2.65+.3,9.9,10.3,.6,0)}
        block(f,c-1.95,c+1.95,11.3,11.6,.6);for(const s of [-1,1])k.beam(spot(f,c+s*2,.4,11.7),spot(f,c+s*.7,.4,12.5),.5,.28);block(f,c-.55,c+.55,11.6,12.4,.6);arch(f,c,7.3,7.3,.12,.42,.62,10,0,360)
      });const st='#a8927f';for(const s of [-1,1]){figure(...spot(f,c+s*2.65,.45,6.6),2.3,{ink:st,turn:f.turn,n:7});loose('#8a7d63',IRON,()=>k.beam(spot(f,c+s*2.65-.5,.7,6.6),spot(f,c+s*2.65-.5,.7,9.4),.06))}figure(...spot(f,c,.4,12.4),2,{ink:st,turn:f.turn,n:7})
      // The rider.
      loose(st,PLAIN,()=>{const p=(u,o,y)=>spot(f,c+u,o,y);k.beam(p(-.7,-.1,8.35),p(.6,.1,8.7),.62,.62);k.beam(p(.5,.1,8.7),p(.95,.15,9.5),.36,.36);k.beam(p(.9,.15,9.5),p(1.25,.2,9.2),.26,.24);for(const [a,b,y] of [[-.75,-.9,7.3],[-.45,-.4,7.25],[.5,.95,7.9],[.6,.75,7.5]])k.beam(p(a,0,8.3),p(b,.05,y),.2,.2);k.beam(p(-.8,-.1,8.5),p(-1.1,-.1,7.7),.18,.2);k.beam(p(-.1,.05,8.9),p(-.1,.05,9.7),.42,.36);const h=p(-.1,.05,9.7);k.cone(h[0],h[2],.14,.17,h[1],h[1]+.22,8);k.cone(h[0],h[2],.17,.05,h[1]+.22,h[1]+.42,8)})
    })
    item(['Barracks','Kaserne'],['Buildings around the lower ward, used as barracks in the 18th century.','Bauten um den unteren Hof, im 18. Jahrhundert Kaserne.'],()=>{
      // Dormers with round heads in the steep lower roofs.
      const dorm=(f,u,y,o=-.35,w=1.15)=>{loose(OLD,PLAIN,()=>{block(f,u-w/2-.16,u-w/2,y,y+1.25,o+.06,o-.9);block(f,u+w/2,u+w/2+.16,y,y+1.25,o+.06,o-.9);arch(f,u,y+1.2,y+1.2,w/2,.18,o+.1,9);for(let i=0;i<6;i++){const a=i/6*Math.PI,b=(i+1)/6*Math.PI,r=w/2+.18,p=(t,d)=>spot(f,u+Math.cos(t)*r,d,y+1.2+Math.sin(t)*r);k.quad(p(a,o+.1),p(a,o-1.7),p(b,o-1.7),p(b,o+.1))}});loose('#3a444b',GLASS,()=>{block(f,u-w/2,u+w/2,y,y+1.2,o,o-.4);arch(f,u,y+1.2,y+1.2,0,w/2,o,9)});loose('#cbbba6',PLAIN,()=>{block(f,u-.04,u+.04,y,y+1.7,o+.03,o);block(f,u-w/2,u+w/2,y+.75,y+.82,o+.03,o)})}
      const n=F([-17,-46.2],[31.2,-25.4]),w=F([-26.1,-24.5],[-17,-46.1]),e=F([29.6,-21.7],[20,.8]),o=F([-23.5,-66.3],[-38.3,-29.9]),b=F([36.3,-35.9],[-14.9,-57.8])
      for(const u of [3.6,6.6,9.6,12.6,15.6,18.6,34.6,38,41.4,44.8,48.2])dorm(n,u,8.3);for(const u of [2.6,5.4,8.2,11,13.8,16.6,19.4])dorm(w,u,8.5);for(const u of steps(2.6,23,9))dorm(e,u,11.4,-.3);for(const u of steps(4,26,6))dorm(o,u+3,8,-.4);for(const u of steps(4,52,10))dorm(b,u,7.5,-.45)
      // Middle bay of the north wing with its gable.
      {const f=F([2.4,-36.9],[11,-33.2]),L=f.long,c=L/2,us=[1.9,c,L-1.9];wall(f,[[0,-3],[L,-3],[L,10.3],[c,13.7],[0,10.3]],[...row(f,7.6,us,1.2,1.8),...row(f,3.8,us,1.2,2),...row(f,-.2,[us[0],us[2]],1.25,2.1),...door(f,c,-1.1,1.6,2.9,{kind:'rect'}),[f.at(c),11,'round',.9,.9,.3,'pane']],'#c9b196')
        for(const u of [.55,L-.55])for(let y=-1;y<9.4;y+=.62)loose(TRIM,PLAIN,()=>block(f,u-.5,u+.5,y,y+.52,.1));loose(TRIM,PLAIN,()=>{ledge(f,0,L,9.7,.4,.35);for(const s of [-1,1])k.beam(spot(f,c+s*(c+.4),.15,10.25),spot(f,c,.15,14),.6,.35);block(f,c-1.3,c+1.3,2.1,2.4,.4);arch(f,c,2.6,2.7,.15,.25,.25,8);arch(f,c,11.45,11.45,.45,.2,.12,12,0,360);for(const s of [-1,1])k.beam(spot(f,c+s*.8,.1,11.3),spot(f,c+s*2.4,.1,10.9),.35,.12)})
        k.using({ink:'#c9b196',kind:ASHLAR},()=>{for(const [u,s] of [[0,1],[L,0]]){const p=[spot(f,u,0,-3),spot(f,u,-4,-3),spot(f,u,-4,10.3),spot(f,u,0,10.3)];k.polygon(s?p.reverse():p)}});k.using({ink:GREEN,kind:PLAIN},()=>{const p=(u,d,y)=>spot(f,u,d,y);k.quad(p(c,.4,14.1),p(-.6,.4,10.3),p(-.6,-3.6,10.3),p(c,-3.6,14.1));k.quad(p(L+.6,.4,10.3),p(c,.4,14.1),p(c,-3.6,14.1),p(L+.6,-3.6,10.3))})}
      // Tunnel of the road through the western wing.
      loose(TRIM,PLAIN,()=>{arch(w,7,-2,.8,2.3,.7,.1,14);arch(o,32,-3.2,-.6,2.3,.6,.1,12);for(const [f,y] of [[n,2.9],[w,2.9],[e,3.1]])ledge(f,0,f.long,y,.16,.08);ledge(e,0,e.long,6.8,.16,.08)});gutter(n,0,21,7.9,.35);gutter(n,31.2,n.long,8.1,.35);gutter(w,0,w.long,8,.35);gutter(e,3.6,e.long,11,.35)
      // The small portal in the corner.
      {const f=F([28.5,-22.2],[26.9,-18.5]);loose(TRIM,PLAIN,()=>{ledge(f,0,f.long,3.8,.3,.25);for(let i=0;i<9;i++)arch(f,.6+i*.35,4.4+Math.sin(i*.4)*.8,4.4+Math.sin(i*.4)*.8,.1,.22,.1,6,0,360)});loose('#4a3f37',WOOD,()=>{block(f,1.1,2.9,-1.2,1.2,.05);arch(f,2,1.2,1.2,0,.9,.05,10)});loose(TRIM,PLAIN,()=>arch(f,2,-1.2,1.2,.9,.4,.16,10))}
      for(const [x,z,y] of [[-19,-50.4,13.6],[-3,-46.6,13.4],[14,-39,13.4],[24,-34.6,13.4],[-26,-42,13.4],[34,-18,17],[29,-6,17]])loose('#a4786a',PLAIN,()=>{k.box(frame(x,z,66),1,.7,y-1.2,y+1.3);k.box(frame(x,z,66),1.2,.9,y+1.25,y+1.45)})
      // Fountain with a fluted pillar.
      const c=[-7,-8.5],y=ground(...c);k.using({ink:EARTHEN,kind:ASHLAR},()=>{const q=frame(...c,66);k.box(q,4.6,2.8,y-.3,y+.95);k.box(q,4.9,3.1,y+.85,y+1.05)});loose(TRIM,PLAIN,()=>{cone(c,.34,.28,y+1,y+3.1,10);cone(c,.42,.42,y+1,y+1.3,10);cone(c,.4,.12,y+3.1,y+3.6,10)})
    })
  }
  /** Statues and masonry on the terraces. */
  function walls(){
    const c=[-119.5,9.5],y=ground(...c);k.using({ink:EARTHEN,kind:ASHLAR},()=>{const q=frame(...c,102);k.box(q,1.6,1.6,y-.3,y+.5);k.box(q,1.2,1.2,y+.5,y+2);k.box(q,1.5,1.5,y+2,y+2.2)});figure(c[0],y+2.2,c[1],2.5,{ink:EARTHEN,turn:258,n:7,arm:1})
  }
}

/** Real windows in the measured walls of the lower ward. */
function openings(k){
  const {pane,loose,arch}=carpenter(k,{stone:TRIM,trim:TRIM,roof:LEAD,dark:'#3a3532',bar:'#8a7466'}),list=[],row=(f,y,us,w=1.2,h=2)=>list.push(...us.flatMap(u=>pane(f,u,y,w,h,{frame:.2,bars:[2,4],deep:.3}))),door=(f,u,y,w,h,back='door',deep=.5)=>{loose(TRIM,PLAIN,()=>arch(f,u,y,y+h-w/2,w/2,.28,.1,10));list.push([f.at(u),y,'round',w,h,deep,back])}
  const a=F([-17,-46.2],[2.8,-37.8]),b=F([11.3,-34],[31.2,-25.4]),e=F([26.9,-15.3],[20,.8]),w=F([-26.1,-24.5],[-17,-46.1]),o=F([-23.5,-66.3],[-38.3,-29.9]),s=F([-38.3,-29.9],[-26.1,-24.5])
  for(const f of [a,b]){const us=steps(1.8,f.long-1.6,7);row(f,4.1,us);row(f,.2,us.filter((_,i)=>i!==4),1.15,1.8);door(f,us[4],-1.2,1.3,2.7)}
  {const us=steps(1.4,e.long-1.5,7);row(e,7.4,us);row(e,3.8,us);row(e,.2,us.filter((_,i)=>i!==1),1.2,1.6);door(e,us[1],-1,1.4,2.8)}
  {row(w,4,[1.7,5.4,8.4,11.7,14.9,18.7,21.6],1.15,1.9);row(w,.1,[18.7,21.6],1.1,1.7);row(w,.6,[1.7],.8,1);door(w,13.4,-1.2,1.7,2.9);list.push([w.at(7),-2,'round',4.6,5.1,6,'dark'])}
  {const us=[2.5,6.2,10,13.7,18.6,22.6,26.5,30.3,33.7];row(o,3.7,us,1.1,1.8);row(o,-.6,us.slice(1,7),.9,1.2);list.push([o.at(32),-3.2,'round',4.6,4.9,6,'dark'])}
  row(s,4.2,[2.6,6.2,9.8],1.15,1.9);row(s,.2,[2.6,6.2,9.8],1,1.6)

  return list
}

export const castle=surveyed({
  id:'plassenburg',name:['Plassenburg','Plassenburg'],place:['Germany','Deutschland'],spot:[11.4647,50.1082],zero:411,survey:190,reach:170,
  // No trees in the court.
  clear:(x,z)=>x>-102&&x<-40-(z-15)*.3&&z>2+(x+95)*.23&&z<37+(x+102)*.5,
  level:[...FEET,[[[-95,3],[-100.5,36],[-56,58.5],[-53.5,55],[-41,16],[-41,14.5]],12.8]],
  look:{wall:[STONE,ASHLAR],roof:[NEW,TILES],trim:TRIM,...plain,openings,parts:[
    [-107,10,{...plain,bands:()=>[],paintRoof:(x,y,z)=>TOPS.some(([c,r,h])=>y>h-.01&&Math.hypot(x-c[0],z-c[1])<r)?false:x>-50&&x<-24&&z<50?[OLD]:z<-3&&x>-95?['#8c6a5b']:z<9&&x>-90?[OLD]:null}],
    [-42,48,{...plain,roof:[OLD,TILES],bands:()=>[]}],[0,70,{...plain,bands:()=>[]}],[-83,5.2,{skip:true}],[-83,7.1,{skip:true}],
    [9,-40,{...plain,bands:(x,y,z)=>Math.hypot(x-6.7,z+35)<1.5?[]:null,wall:[RED,ASHLAR],roof:[OLD,TILES]}],
    [23,9,{...plain,bands:()=>[],roof:['#6a7077',SLATE]}]
  ]},more,
  about:['Roofs and the ground come from the official 3D survey of today. The walls of the upper castle, its court, the towers and gates are drawn by hand after photographs; small heights and the carvings of the court are estimated. The survey does not show the inside.','Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Die Mauern der Hochburg, ihr Hof, die Türme und Tore sind von Hand nach Fotografien gezeichnet, kleine Höhen und die Bildwerke des Hofs sind geschätzt. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['The castle of the margraves above Kulmbach, without the outer works that were blown up in 1806.','Die Burg der Markgrafen über Kulmbach, ohne die Außenwerke, die ab 1806 gesprengt wurden.']]],
  home:[[-25,6,5],200,22,270],
  sights:[[['Beautiful Court','Schöner Hof'],[-62,10,30],130,50,100],[['From the town','Von der Stadt'],[-60,8,20],245,8,230],[['Lower court','Unterer Hof'],[5,4,0],110,42,130],[['From above','Von oben'],[-20,0,10],180,60,330]],
  story:[['The castle is first named in 1135. The counts of Andechs built it at this place around 1240, and in 1340 it came to the Zollerns, who ruled Franconia from here. In 1430 it withstood the Hussites.','Die Burg wird 1135 zuerst genannt. Die Grafen von Andechs bauten sie um 1240 an diese Stelle, 1340 kam sie an die Zollern, die von hier ihr fränkisches Land regierten. 1430 hielt sie den Hussiten stand.'],
    ['The wild margrave Albrecht Alcibiades made war on half the Empire; his enemies burned the castle in 1554. Georg Friedrich had it rebuilt until 1569 by Caspar Vischer as one of the finest courts of the Renaissance in Germany. In 1806 it surrendered to Bavarians and French, and its works were blown up.','Der wilde Markgraf Albrecht Alcibiades führte Krieg gegen das halbe Reich, 1554 brannten seine Gegner die Burg nieder. Georg Friedrich ließ sie bis 1569 von Caspar Vischer neu bauen, mit einem der schönsten Renaissancehöfe Deutschlands. 1806 ergab sie sich Bayern und Franzosen, und die Festungswerke wurden gesprengt.']],
  sources:[['Castles in Bavaria: Plassenburg','https://hdbg.eu/burgen/detail/burgschloss-plassenburg/90']]
})
