import {ASHLAR,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD,within} from './kit.js'
import {face,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'
import {drawTown,townOf} from './town.js'
import around from './towns/orebro.js'

// Örebro. Outlines of castle, island and river from OpenStreetMap in metres around 15.2153 E, 59.2740 N. Heights by the scale of photographs of the east,
// west and south fronts, with the diameters of the round towers in the plan. Level 0 is the foot of the towers.
const SEA=-2.2,EAVES=24.8,RIDGE=31.6,FORE=1,BANK=.3
const [SE,NE,NW,SW]=[[21.4,28.4],[20.4,-22.7],[-17.2,-22.3],[-16,27.9]],court=[[-6.5,14.8],[6.2,14.8],[6.1,-7.4],[-6.6,-7.4]]
const isle=[[-28,37],[-30,31],[-26,22],[-27,-15],[-32,-24],[-29,-32],[-21,-35],[-14,-32.5],[23,-33.5],[29,-32],[33,-24],[33,-20],[30,-16],[36,-12],[39,-7],[41,-1],[40.6,7],[39,15],[36,20],[33,22],[30,24],[33,32],[29,38],[21,40],[20,43],[14,50],[3,54],[-3,53],[-9,48],[-14,42],[-20,42]]
const CORE=grow(isle,-3.4),FOOT=grow(isle,3),ROUND=grow(isle,4),yard=[[20,24.5],[30.3,24],[33,22],[36,20],[39,15],[40.6,7],[41,-1],[39,-7],[36,-12],[30.3,-15.8],[20,-15.8]]
// The river within 240 m, cut off straight at the rim, and its small islands.
const RIVER=[[[240,35],[240,91],[181,47],[170,45],[161,48],[143,69],[124,128],[108,165],[105,167],[40,155],[22,148],[0,136],[-25,119],[-59,90],[-43,77],[-40,81],[-30,73],[-24,73],[-18,76],[-16,79],[-17,84],[19,92],[47,93],[109,84],[117,75],[143,34],[146,27],[174,-15],[197,6]],[[146,27],[143,24],[90,4],[91,-1],[86,-2],[85,2],[62,-6],[57,-1],[46,39],[38,49],[30,56],[18,63],[8,64],[-48,56],[-55,58],[-68,69],[-76,56],[-98,31],[-123,21],[-216,16],[-240,22],[-240,-121],[-233,-103],[-228,-80],[-223,-18],[-221,-16],[-109,-15],[-95,-10],[-94,-8],[-80,-15],[-71,-33],[-65,-35],[-59,-40],[-56,-45],[-50,-64],[-45,-71],[-41,-71],[-29,-92],[28,-68],[52,-54],[75,-55],[86,-51],[88,-52],[95,-44],[104,-42],[105,-47],[113,-43],[115,-49],[166,-28],[174,-15]]]
const HOLMS=[[[109,95],[119,99],[120,109],[112,133],[106,143],[98,148],[79,151],[53,148],[30,140],[21,130],[20,120],[29,107],[53,105],[80,96]],[[1,111],[1,114],[-2,117],[-8,112],[-7,108],[-3,106]]]
const LIP=3.6,BANKS=RIVER.map(r=>[r,grow(r,LIP)]),EDGE=239
const near=(x,z)=>Math.abs(x)<EDGE&&Math.abs(z)<EDGE,wet=(x,z)=>RIVER.some(r=>within(r,x,z))&&!HOLMS.some(r=>within(r,x,z))
const town=townOf(around)
export function land(x,z,natural){
  if(within(CORE,x,z))return -.8
  if(within(FOOT,x,z))return SEA-1.6
  if(near(x,z)){if(wet(x,z))return SEA-2;return BANKS.some(([,wide])=>within(wide,x,z))||HOLMS.some(r=>within(r,x,z))?BANK-.9:BANK}
  if(!town.dry(x,z))return SEA-2
  // The measured heights carry the roofs of the town, which stands on level ground.
  const t=Math.min(1,Math.max(0,(Math.hypot(x,z)-650)/350));return BANK+(Math.max(natural-1.5,BANK)-BANK)*t*t*(3-2*t)
}
const STONE='#b3a58a',PALE='#cfc2a2',SLAT='#5d6167',LEAD='#54585c',COPPER='#7f9a8f',RIM='#a39a86',FRAME='#6b4a40'

export function build(k,ground){
  const m=mason(k,{stone:PALE,trim:PALE,roof:SLAT,metal:'#3a4340'}),{rows,ledge,block,arch,loose,pilaster}=m,n=nordic(k,m,{brick:'#8d6152',pale:PALE,copper:COPPER,tile:SLAT,gold:'#c9a44a'}),{person,banner,tree}=props(k,ground)
  const {scrolled}=renaissance(k,m,n,{stone:PALE,brick:STONE,roof:COPPER,turn:0}),story=(name,text,draw)=>k.using({item:{name,text}},draw),wall=draw=>k.using({ink:STONE,kind:RUBBLE},draw)
  const none={n:1,kind:'rect',over:false,sill:false,rim:0},pane={...none,w:1.35,h:2.15,rim:.16,sill:true,frame:[FRAME,.08],bars:[2,3,PALE],deep:.45},low={...pane,h:1.85},twin={...none,n:2,w:.5,h:1.75,gap:.22,kind:'round',rim:.12,frame:[FRAME,.06],deep:.4},small={...pane,w:1.1,h:1.4},hole={...none,w:.7,h:.7,back:'dark',deep:.9,rim:.14},door={...none,w:1.9,h:3.9,kind:'round',back:'door',deep:.8}
  const [S,E,N,W]=[face(SW,SE),face(SE,NE),face(NE,NW),face(NW,SW)]
  const inks=['#c4b595','#9f927b','#94938e','#cdbc96','#b39c7b','#8a857a','#b7b1a2','#b48f7c']
  /* Field stones of the wall, no two alike, clear of the windows: list of [along, sill, width, height]. */
  const stones=(f,c,y0,y1,clear,inside=()=>true,a0=0,a1=f.long,out=.03)=>{for(let i=0;i<c;i++){const a=.2+k.roll()*.36,b=a*(.4+k.roll()*.35),u=a0+a+k.roll()*(a1-a0-2*a),y=y0+k.roll()*(y1-y0),t=k.roll()*6;if(!inside(u,y,a)||clear.some(([v,s,w,h])=>Math.abs(u-v)<w/2+a+.25&&y+b>s-.25&&y-b<s+h+.3))continue;loose(inks[Math.floor(k.roll()*8)],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>{const e=t+j*1.0472+k.roll()*.35,r=.8+k.roll()*.25;return [u+Math.cos(e)*a*r,y+Math.sin(e)*b*r]}),out))}}
  const pipe=(f,u,y0,y1)=>loose('#3c3c3e',PLAIN,()=>{const [x,z]=f.at(u,.16);k.cone(x,z,.09,.09,y0,y1,6);k.cone(x,z,.09,.22,y1-.4,y1,6)})
  const fill=(f,u,w,y0,y1,ink,o=.02)=>loose(ink,PLAIN,()=>n.sheet(f,[[u-w/2,y0],[u+w/2,y0],[u+w/2,y1-w/2],...Array.from({length:9},(_,i)=>[u+Math.cos(i/8*Math.PI)*w/2,y1-w/2+Math.sin(i/8*Math.PI)*w/2]),[u-w/2,y1-w/2]],o))

  /* ---- The block ---- */
  const plan=[
    [S,[[21,[8.5,14,21.4,30.5],low],[15.4,[8.5,14,21.4,30.5],pane],[9.7,[14,21.4,30.5],pane],[9.7,[8.5],twin],[4.2,[14,30.5],small],[.05,[21.4],{...door,w:1.9,h:3}]]],
    [E,[[20.9,[6,10.4,18.4,25.1,31.6,40.4,44.7],low],[20.9,[36],{...twin,h:1.35}],[15.2,[6,10.4,18.4,25.1,31.6,40.4,44.2],pane],[15.2,[36],twin],[9.2,[6,10.4,18.4,25.1,31.6,40.4,44.2],pane],[9.2,[36],twin],[4,[9,18.4,31.6,40.4,43.6],pane],[4,[36],twin],[3,[13.4],{...small,w:1,h:.9}],[FORE+.45,[25.1],door]]],
    [N,[[21,[9.5,13.5,19,24.5,28],low],[15.7,[9.5,13.5,19,24.5,28],pane],[10.2,[9.5,13.5,19,24.5,28],pane],[5,[9.5,19,28],small]]],
    [W,[[21.1,[10.2,15.9,19.7,25.9,30.3],low],[21.1,[34],{...twin,h:1.35}],[15.9,[10.2,15.9,19.7,25.9,30.3],pane],[15.9,[34,40],twin],[10.7,[10.2,15.9,19.7,25.9,30.3],pane],[10.7,[34,40],twin],[5.5,[15.9,30.3],small],[20.8,[40.6],twin]]]]
  story(['Castle block','Schlossblock'],['Four wings of field stone enclose a small court. The castle was probably begun in the early 14th century as a rectangle of walls with towers, and rebuilt as a palace of the Renaissance from the 1570s to 1627. Its present look goes back to the restoration of 1897 to 1900.','Vier Flügel aus Feldstein umschließen einen kleinen Hof. Die Burg wurde wohl im frühen 14. Jahrhundert als Mauerrechteck mit Türmen begonnen und von den 1570er Jahren bis 1627 zum Renaissanceschloss umgebaut. Ihr heutiges Aussehen geht auf die Restaurierung von 1897 bis 1900 zurück.'],()=>{
    const inside=[face(court[1],court[0]),face(court[2],court[1]),face(court[3],court[2]),face(court[0],court[3])],own=inside.flatMap((f,i)=>{const l=i%2?[3,8.2,14,19.2]:[2.6,6.4,10.1];return rows(f,[[19.6,l,low],[14,l,pane],[8.6,l,pane],[3.6,l.slice(1),small],[.05,[l[0]],{...door,w:1.5,h:2.7}]])})
    wall(()=>k.solid([SW,SE,NE,NW],-1,EAVES,{under:false,openings:plan.flatMap(([f,l])=>rows(f,l)),holes:[court],yard:own}))
    for(const [f,l] of plan){
      const clear=l.flatMap(([y,us,o])=>us.map(u=>[u,y,o.w*(o.n>1?2.6:1),o.h]));if(f===E)clear.push([25.1,1,5.2,8],[25.1,8,2.6,5]);stones(f,f===E||f===W?1150:760,.3,24,clear)
      loose(PALE,PLAIN,()=>{ledge(f,0,f.long,EAVES-.4,.4,.28);for(let u=.4;u<f.long-.3;u+=.8)block(f,u,u+.34,EAVES-.75,EAVES-.4,.2)})
      // Anchors of iron between the storeys.
      loose('#3a3b3a',IRON,()=>{for(const y of [13.6,19.4])for(let u=8;u<f.long-7;u+=6.7)k.beam(n.at(f,u,y,.05),n.at(f,u,y+.75,.05),.07)})
    }
    for(const u of [15.6,33.8])pipe(E,u,FORE,EAVES);pipe(S,26.6,0,EAVES);pipe(W,12.6,0,EAVES)
    // A patch of brick on the west front and a pointed arch walled up in the south.
    loose('#a8775f',PLAIN,()=>n.sheet(W,[[11.4,11],[14.4,10.4],[14.9,15],[14.2,20.6],[11.7,20.4]],.02));loose(PALE,PLAIN,()=>{const c=8.5,g=t=>[c-1.9*Math.cos(t),10.9+2.7*Math.sin(t)];for(const s of [-1,1])for(let i=0;i<6;i++){const p=g(i/6*1.5708),q=g((i+1)/6*1.5708);k.beam(n.at(S,c+s*(p[0]-c),p[1],.05),n.at(S,c+s*(q[0]-c),q[1],.05),.24,.1)}})
    k.using({ink:'#a29a8c',kind:PAVING,loose:true},()=>k.lid(court,.02))
  })
  /* ---- Roof ---- */
  const O=.45,o=grow([SW,SE,NE,NW],O),r=grow([SW,SE,NE,NW],-7.6),rise=(RIDGE-EAVES)/(7.6+O),q=grow(court,.35),V=([x,z],y)=>[x,y,z]
  story(['Roof','Dach'],['A slate roof with small copper dormers covers all four wings.','Ein Schieferdach mit kleinen Kupfergauben deckt alle vier Flügel.'],()=>{
    for(let i=0;i<4;i++){const j=(i+1)%4,s=(...l)=>k.using({ink:SLAT,kind:SLATE},()=>{const [a,b,c]=l,y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(y>0?l:[...l].reverse())});s(V(o[i],EAVES),V(o[j],EAVES),V(r[j],RIDGE),V(r[i],RIDGE));s(V(q[i],EAVES),V(q[j],EAVES),V(r[j],RIDGE),V(r[i],RIDGE));loose(LEAD,PLAIN,()=>{k.beam(V(r[i],RIDGE),V(r[j],RIDGE),.35,.2);k.beam(V(r[i],RIDGE),V(o[i],EAVES),.25,.14);k.beam(V(o[i],EAVES-.05),V(o[j],EAVES-.05),.22,.2)})
      // A light band of slates below the ridge.
      loose('#8b8e90',PLAIN,()=>{const f=[S,E,N,W][i];for(let u=9;u<f.long-9;u+=.7)for(const e of [0,.35]){const y=RIDGE-1-e*1.2,out=O-(y-EAVES)/rise;k.beam(n.at(f,u+e,y+.04,out),n.at(f,u+e+.3,y+.04,out),.16,.05)}})}
    for(const [f,us] of [[E,[7,14.8,35.8,43.6]],[W,[9.9,17.8,26,33]],[S,[8,17.4,26]],[N,[9.5,19,28.5]]])for(const u of us){
      const y=EAVES+1.1,out=O-1.1/rise+.1,g=f.part(u-.75,u+.75,out);loose(COPPER,PLAIN,()=>k.solid([g.at(0),g.at(1.5),g.at(1.5,-2.2),g.at(0,-2.2)],y-.2,y+1.5,{under:false}));loose('#2f3437',PLAIN,()=>n.sheet(g,[[.35,y+.15],[1.15,y+.15],[1.15,y+1.3],[.35,y+1.3]],.03));k.using({ink:COPPER,kind:PLAIN},()=>k.roof(n.inwards(g,.75,-1.5),3.4,1.5,y+1.5,1.35,{over:.2,gable:{ink:COPPER,kind:PLAIN}}))
    }
    const st=(p,s,t,turn)=>{const x=p[0]+(s[0]-p[0])*t,z=p[1]+(s[1]-p[1])*t;n.stack(x,z,turn,RIDGE-1.6,RIDGE+1.7,{l:1.3,w:.9,ink:'#8d6f62'})};for(const [i,t] of [[1,.15],[1,.92],[2,.5],[3,.1],[3,.36],[3,.62],[3,.86],[0,.5]])st(r[i],r[(i+1)%4],t,i%2?0:90)
    const [fx,fz]=r[1];loose('#e4e0d4',WOOD,()=>k.cone(fx-1,fz-22,.12,.05,RIDGE,RIDGE+8,6));loose('#2c5f96',PLAIN,()=>{const y=RIDGE+6.4,l=[[fx-1,y,fz-22],[fx-1,y,fz-24.6],[fx-1,y+1.5,fz-24.6],[fx-1,y+1.5,fz-22]];k.quad(...l);k.quad(...[...l].reverse())});loose('#e2b93c',PLAIN,()=>{const y=RIDGE+6.4;for(const e of [-.03,.03]){k.beam([fx-1+e,y+.75,fz-22],[fx-1+e,y+.75,fz-24.6],.02,.26);k.beam([fx-1+e,y,fz-22.9],[fx-1+e,y+1.5,fz-22.9],.02,.26)}})
  })
  story(['Scroll gable and portal','Volutengiebel und Portal'],['The entrance front in the east carries a gable of scrolls. Two lions rest on the broken pediment above the portal.','Die Eingangsfront im Osten trägt einen Volutengiebel. Auf dem gesprengten Giebel über dem Portal ruhen zwei Löwen.'],()=>{
    const c=25.1,g=E.part(0,E.long,.12),y=EAVES-.5,half=[[5.4,y],[5.4,y+1.5],[5.15,y+2.5],[4.4,y+3.2],[3.7,y+3.6],[3.35,y+4.3],[3.25,y+5],[2.9,y+5.7],[2.2,y+6.2],[1.75,y+6.5],[1.6,y+7.3],[1.6,y+8]]
    scrolled(g,c,half,{thick:.8,ink:STONE,cap:0,tip:.01,belts:[[y,5.5]],over:.12});const top=y+8;wall(()=>k.plate(g.frame(c,-.34),Array.from({length:11},(_,i)=>[Math.cos(i/10*Math.PI)*1.6,top+Math.sin(i/10*Math.PI)*1.6]),[],.8));loose(PALE,PLAIN,()=>{arch(g,c,top,top,1.6,.2,.12,12);for(const s of [-1,1])block(g,c+s*1.75-.35,c+s*1.75+.35,top-.2,top+.05,.2,-.75);arch(g,c,y+6.6,y+6.6,.5,.16,.1,12,0,360)})
    stones(g,230,y+.3,y+7.5,[[c,y+2.2,3.2,2.6],[c,y+6,1.3,1.3]],(u,v,a)=>{const w=v-y<2?5:v-y<4?3.4:v-y<5.5?2.6:1.3;return Math.abs(u-c)<w-a},c-5,c+5,.09)
    loose(PALE,PLAIN,()=>block(g,c-1.5,c+1.5,y+2.2,y+4.75,.1));loose('#303437',PLAIN,()=>{for(const a of [-.9,0,.9])n.sheet(g,[[c+a-.35,y+2.4],[c+a+.35,y+2.4],[c+a+.35,y+4.5],[c+a-.35,y+4.5]],.12)});loose(PALE,PLAIN,()=>block(g,c-1.3,c+1.3,y+3.6,y+3.74,.16));loose('#33373a',PLAIN,()=>n.sheet(g,Array.from({length:10},(_,i)=>[c+Math.cos(i*.628)*.45,y+6.6+Math.sin(i*.628)*.45]),.09));const [x,z]=g.at(c,-.34);n.knob(x,z,top+1.6,.9)
    // The gable's roof runs back into the main one.
    const f=n.inwards(E,c,-4);k.using({ink:SLAT,kind:SLATE},()=>k.roof(f,7.4,6.4,EAVES+2.2,4.6,{over:.05}))
    // Portal: columns on high bases with bands, entablature, broken pediment with lions.
    const F=FORE,ink='#cdb98a';loose(ink,ASHLAR,()=>{
      for(const s of [-1,1]){block(E,c+s*1.75-.6,c+s*1.75+.6,F,F+1.5,.95);block(E,c+s*1.75-.5,c+s*1.75+.5,F+1.5,F+5.3,.25);const [x,z]=E.at(c+s*1.75,.58);k.column(x,z,.3,F+1.5,F+5.2,{n:12});for(const y of [2.2,2.9,3.6,4.3])k.cone(x,z,.37,.37,F+y,F+y+.3,12);block(E,c+s*1.75-.6,c+s*1.75+.6,F+5.2,F+6,.95)}
      arch(E,c,F+.4,F+3.4,1,.42,.3,12);block(E,c-2.3,c+2.3,F+5.3,F+5.95,.45);block(E,c-2.6,c+2.6,F+5.95,F+6.25,1.15);for(let i=0;i<9;i++)block(E,c-2.1+i*.525-.1,c-2.1+i*.525+.1,F+5.55,F+5.9,.6)
      for(const s of [-1,1]){k.beam(n.at(E,c+s*2.65,F+6.4,.55),n.at(E,c+s*.95,F+7.5,.55),1.05,.24)}
      for(const a of [[-.25,.25,F+4.35,F+5.2,.5]])block(E,c+a[0],c+a[1],a[2],a[3],a[4]);for(let i=0;i<4;i++)block(E,c-1.6-i*.3,c+1.6+i*.3,F-.1,F+.42-i*.11,1.2+i*.32)
      // The window above has a small pediment of its own.
      k.beam(n.at(E,c-1.1,11.85,.12),n.at(E,c,12.7,.12),.28,.2);k.beam(n.at(E,c+1.1,11.85,.12),n.at(E,c,12.7,.12),.28,.2);block(E,c-1.15,c+1.15,11.6,11.85,.3)
    })
    loose('#c2aa78',PLAIN,()=>{for(const s of [-1,1]){
      // A sitting lion: haunches, chest, mane, head, forelegs and tail.
      const p=(a,y,o=.6)=>n.at(E,c+s*a,F+y,o),up=(a,o,l)=>{const [x,,z]=p(a,0,o);for(let i=0;i<l.length-1;i++)k.cone(x,z,l[i][0],l[i+1][0],F+l[i][1],F+l[i+1][1],9)}
      up(2.1,.6,[[.3,6.9],[.42,7.15],[.4,7.55],[.2,7.85]]);k.beam(p(2.1,7.45),p(1.62,8.3),.5,.55);up(1.6,.62,[[.24,7.6],[.3,7.95],[.5,8.3],[.54,8.65],[.44,9],[.2,9.2]])
      k.beam(p(1.55,8.72,.8),p(1.5,8.7,1.32),.44,.46);k.beam(p(1.5,8.6,1.2),p(1.48,8.57,1.5),.3,.26);for(const e of [-.24,.24])k.beam(p(1.55+e,9,.9),p(1.55+e,9.2,.9),.14,.12)
      for(const o of [.35,.85]){k.beam(p(1.6,8.2,o),p(1.35,7.5,o),.2);k.beam(p(1.35,7.5,o),p(1.1,7.45,o),.22,.16)}k.beam(p(2.45,7.1,.8),p(2.7,7.7,.9),.09);k.beam(p(2.7,7.7,.9),p(2.55,8.2,.9),.09)
    }})
  })
  story(['Stepped gable','Treppengiebel'],['Beside the tallest tower a stepped gable with paired windows closes the south wing in the west.','Neben dem höchsten Turm schließt im Westen ein Treppengiebel mit gekuppelten Fenstern den Südflügel ab.'],()=>{
    const c=40.6,h=5.4,g=W.part(0,W.long,.3),y=EAVES,right=[];for(let i=0;i<7;i++){const a=h*(1-i/7.4),b=h*(1-(i+1)/7.4),v=y+.9+i*1.28;right.push([a,i?v:y-24],[a,v+(i===6?1.28:0)]);if(i<6)right.push([a,y+.9+(i+1)*1.28-1.28],[b,y+.9+i*1.28])}
    const half=[[h,-1]];for(let i=0;i<7;i++){const v=y+1+i*1.28;half.push([h*(1-i/7.4),v]);if(i<6)half.push([h*(1-(i+1)/7.4),v])}
    const cut=(u,v,w,t)=>[[u-w/2,v],[u-w/2,v+t],[u+w/2,v+t],[u+w/2,v]],cuts=[cut(-.4,20.8,.5,1.5),cut(.4,20.8,.5,1.5),cut(-.4,25.2,.55,1.6),cut(.4,25.2,.55,1.6),cut(-.38,28.6,.5,1.4),cut(.38,28.6,.5,1.4),cut(-.4,15.9,.5,1.75),cut(.4,15.9,.5,1.75),cut(-.4,10.7,.5,1.75),cut(.4,10.7,.5,1.75)]
    k.using({ink:'#a3957c',kind:RUBBLE},()=>k.plate(g.frame(c,-.5),[...half,...half.map(([a,v])=>[-a,v]).reverse()],cuts,1));loose('#2b2a29',PLAIN,()=>cuts.forEach(l=>n.sheet(W.part(0,W.long,-.05),[...l].reverse().map(([a,v])=>[c+a,v]),.12)))
    loose(PALE,PLAIN,()=>{for(let i=0;i<7;i++){const a=h*(1-i/7.4),b=i<6?h*(1-(i+1)/7.4):0;for(const s of [-1,1])block(g,Math.min(c+s*(a+.1),c+s*(b-.05)),Math.max(c+s*(a+.1),c+s*(b-.05)),y+1+i*1.28,y+1.18+i*1.28,.12,-1.12)}for(const v of [10.7,15.9,20.8,25.2,28.6])for(const s of [-.4,.4])arch(g,c+s,v,v+1.4,.27,.14,.07,7)})
    stones(g,300,.4,32,cuts.map(l=>[c+(l[0][0]+l[2][0])/2,l[0][1],l[2][0]-l[0][0],l[1][1]-l[0][1]]),(u,v,a)=>Math.abs(u-c)<(v<y?h:h*(1-(v-y)/9.6))-a-.1,c-h,c+h,.03)
    const f=n.inwards(W,c,-4.2);k.using({ink:SLAT,kind:SLATE},()=>k.roof(f,8,10,EAVES,7,{over:.05}))
  })

  /* ---- Round towers ---- */
  const cannon={...none,w:1.7,h:1.35,kind:'round',rim:.2,back:'dark',deep:1.3},wide={...cannon,w:2.6,h:1.7},tube=(x,z,R,y0,y1,list,own=60)=>{
    wall(()=>n.round(x,z,R,y0,y1,list,{n:44}));for(let i=0;i<own*5;i++){const b=k.roll()*360,y=.4+k.roll()*(y1-1);if(list.some(([a,l])=>Math.abs(((b-a+540)%360)-180)*R/57.3<2.6&&l.some(([s,o])=>y>s-.7&&y<s+o.h+.8)))continue;const f=side(x,z,R,b,1.2);stones(f,1,y,y+.01,[],undefined,0,1.2,.035)}}
  /* A ring of windows between copper posts: radius, foot, top. */
  const lattice=(x,z,R,y0,y1,c)=>{loose('#39444a',PLAIN,()=>k.cone(x,z,R,R,y0,y1,40,{under:false,over:false}));loose(COPPER,PLAIN,()=>{for(let i=0;i<c;i++){const a=i/c*6.2832,p=y=>[x+Math.sin(a)*(R+.04),y,z-Math.cos(a)*(R+.04)];k.beam(p(y0),p(y1),i%3?.1:.36,.12)}for(const y of [y0,(y0+y1)/2,y1])k.cone(x,z,R+.1,R+.1,y-.07,y+.07,40)})}
  const skirt=(x,z,R,y0,r1,y1)=>{loose(PALE,PLAIN,()=>k.cone(x,z,R+.1,R+.42,y0-.45,y0,44,{under:false}));n.turned(x,z,[[R+.6,y0],[r1+.8,y1-.35],[r1,y1]],{n:44,ink:SLAT,kind:SLATE})}
  const eight=(x,z,list,tip)=>{n.turned(x,z,list,{n:8,ink:SLAT,kind:SLATE,turn:22.5});loose(COPPER,PLAIN,()=>{for(let i=0;i<list.length-1;i++)for(let j=0;j<8;j++){const p=([r,y],q)=>{const a=(q*45+22.5)/57.2958;return [x+(r+.04)*Math.sin(a),y+.03,z-(r+.04)*Math.cos(a)]};k.beam(p(list[i],j),p(list[i+1],j),.3,.12);k.beam(p(list[i],j),p(list[i],j+1),.26,.14)}});n.turned(x,z,list.slice(-3).map(([r,y])=>[r+.03,y+.05]),{n:8,ink:COPPER,turn:22.5});n.vane(x,z,list.at(-1)[1]-.1,tip-list.at(-1)[1])}
  story(['South-western tower','Südwestturm'],['The tallest of the four towers carries a frieze of small arches, two rings of windows and a slate dome with a lantern.','Der höchste der vier Türme trägt einen Fries kleiner Bögen, zwei Fensterringe und eine Schieferkuppel mit Laterne.'],()=>{
    const [x,z]=[-18.2,31.2],R=9.9;tube(x,z,R,-1.2,15.8,[[183,[[11,{...pane,h:2.5,w:1.5}],[1.4,cannon]]],[208,[[5.2,cannon]]],[155,[[11,{...pane,h:2.5,w:1.5}],[5.2,cannon]]],[232,[[11,{...pane,h:2.5,w:1.5}],[1.4,cannon]]],[262,[[5.2,cannon]]],[285,[[11,{...pane,h:2.5,w:1.5}],[1.4,cannon]]],[130,[[1.4,cannon]]],[310,[[5.2,cannon]]]],110)
    n.ringArches(x,z,R+.02,15.2,52,{every:9,rise:.5,out:.42,ink:PALE,thick:.2,foot:.55});const ring=Array.from({length:15},(_,i)=>[i*24+4,[[18.5,{...low,h:1.2,w:1.3,bars:[3,2,PALE]}]]]);wall(()=>n.round(x,z,R+.42,16.2,20.7,ring,{n:44}))
    skirt(x,z,R+.42,20.7,7.4,22);wall(()=>n.round(x,z,7.3,21.6,24.6,Array.from({length:12},(_,i)=>[i*30+10,[[22.6,{...low,h:1.1,w:1.4,bars:[3,2,PALE]}]]]),{n:40}));loose(PALE,PLAIN,()=>k.cone(x,z,7.35,7.7,24.2,24.6,40))
    n.turned(x,z,[[7.9,24.6],[7.7,25.4],[7.1,26.9],[6.1,28.3],[4.9,29.5],[3.4,30.3],[2.9,30.5]],{n:44,ink:SLAT,kind:SLATE});n.turned(x,z,[[3.05,30.4],[2.95,30.9],[2.5,31]],{n:24});lattice(x,z,2.4,31,32.5,12);n.turned(x,z,[[2.9,32.4],[2.95,32.7],[2.75,33.6],[2.2,34.7],[1.3,35.6],[.8,35.9]],{n:20,ink:SLAT,kind:SLATE,seams:10});n.turned(x,z,[[.95,35.8],[.95,36.1],[.5,36.4],[.45,37.2],[.7,37.4],[.28,37.8],[.16,39.4]],{n:12});n.vane(x,z,39.2,4.8)
  })
  story(['North-western tower','Nordwestturm'],['A broad gun tower with deep niches at water level and round loopholes above them.','Ein breiter Geschützturm mit tiefen Nischen nahe dem Wasser und runden Schießlöchern darüber.'],()=>{
    const [x,z]=[-20.4,-24.1],R=9.9,port={...hole,w:.95,h:.95,kind:'round'},two=[11.4,{...pane,w:1.5,h:2.4}],up=[17.5,small];tube(x,z,R,-1.2,20.2,[[255,[[2.2,wide],up]],[280,[[7.4,port],two]],[305,[[2.2,wide],up]],[330,[[7.4,port],two]],[355,[[2.2,wide],up]],[20,[[7.4,port],two]],[230,[[7.4,port],two]],[45,[up]]],130)
    skirt(x,z,R,20.2,7.5,22.7);lattice(x,z,7.3,22.7,24.4,48);n.turned(x,z,[[8,24.3],[7.9,24.6],[7.4,26.2],[6.4,28],[4.9,29.7],[3.1,31],[1.7,31.8],[.8,32.8],[.3,34]],{n:44,ink:SLAT,kind:SLATE});n.turned(x,z,[[8.05,24.2],[8.05,24.5]],{n:44});n.turned(x,z,[[1.2,32.3],[.5,33.4],[.2,34.8]],{n:12});n.vane(x,z,34.6,3.6)
    loose('#8b8e90',PLAIN,()=>{for(let i=0;i<60;i++){const a=i/60*6.2832,r=6.9,p=(b,y)=>[x+Math.sin(b)*(r+.05),y,z-Math.cos(b)*(r+.05)];k.beam(p(a,27.1),p(a+.05,27.1),.3,.06)}})
  })
  story(['North-eastern tower','Nordostturm'],['A round tower whose eight-sided roof is ribbed with copper.','Ein Rundturm, dessen achteckiges Dach mit Kupferrippen beschlagen ist.'],()=>{
    const [x,z]=[23,-24.1];tube(x,z,8.2,-1.2,14.9,[[80,[[2.6,wide],[10.6,{...pane,w:1.4,h:2.3}]]],[25,[[2.6,wide],[10.6,{...pane,w:1.4,h:2.3}]]],[125,[[2.6,cannon]]],[52,[[6.6,{...hole,w:.4,h:.9}]]],[340,[[2.6,wide],[10.6,{...pane,w:1.4,h:2.3}]]],[140,[[10.6,{...pane,h:2.3}]]]],90)
    skirt(x,z,8.2,14.9,6.5,17.2);lattice(x,z,6.3,17.2,18.7,40);eight(x,z,[[7.2,18.6],[7.15,19.1],[6.2,21.8],[3.6,24],[1.1,25],[.4,26.2],[.12,27.4]],31)
  })
  story(['South-eastern tower','Südostturm'],['The smallest of the four towers has a pointed roof ribbed with copper.','Der kleinste der vier Türme trägt ein spitzes Dach mit Kupferrippen.'],()=>{
    const [x,z]=[23.2,30.8];tube(x,z,7.6,-1.2,14.6,[[75,[[2.4,cannon],[10.4,{...small,h:1.9}]]],[105,[[9.9,{...hole,w:.4,h:.9}]]],[125,[[2.4,cannon],[10.4,{...small,h:1.9}]]],[165,[[2.4,cannon],[10.4,{...small,h:1.9}]]],[200,[[10.4,{...small,h:1.9}]]]],80)
    skirt(x,z,7.6,14.6,5.7,16.7);lattice(x,z,5.5,16.7,18.1,36);eight(x,z,[[6.3,18],[6.2,18.5],[5.4,21],[3.2,23.4],[1.4,25.2],[.5,26.6],[.12,28]],31)
  })

  /* ---- Island ---- */
  const rail=(f,u0,u1,y,o=0,ink='#3f4a48')=>loose(ink,IRON,()=>{const c=Math.max(1,Math.round((u1-u0)/3)),e=(u1-u0)/c;for(let i=0;i<=c;i++){const [x,z]=f.at(u0+i*e,o);k.cone(x,z,.09,.07,y,y+1.05,6);k.cone(x,z,.11,.02,y+1.05,y+1.25,6);if(i<c)for(const h of [.5,.98])k.beam(n.at(f,u0+i*e,y+h,o),n.at(f,u0+(i+1)*e,y+h,o),.05)}})
  story(['Island in the Svartån','Insel in der Svartån'],['The river Svartån flows round the castle island on both sides. From here the castle controlled an important trade route.','Die Svartån umfließt die Schlossinsel auf beiden Seiten. Von hier aus beherrschte die Burg einen wichtigen Handelsweg.'],()=>{
    k.using({ink:RIM,kind:RUBBLE},()=>k.band(isle,0,1e4,-.6,.12,SEA-1.4,-.12));loose('#b7ad98',PLAIN,()=>k.band(isle,0,1e4,-.7,.22,-.14,.04));k.using({ink:'#7c8a4c',kind:EARTH,loose:true},()=>k.lid(isle,0))
    k.using({ink:'#a29a88',kind:ASHLAR},()=>k.solid(yard,-1,FORE,{under:false}));k.using({ink:'#aaa293',kind:PAVING,loose:true},()=>{k.lid(yard,FORE+.02);k.lid([[-6,28],[15,28.4],[16,40],[12,49],[3,53],[-2,52],[-7,44]],.03)})
    for(let i=2;i<9;i++)if(i!==5){const f=face(yard[i],yard[i+1]);rail(f,0,f.long,FORE,-.4)}
    n.hedge([[-24.5,20.5],[-25.3,2]],0,{h:2.4,w:1.2});n.hedge([[-25.4,-1],[-25.6,-13.5]],0,{h:3,w:1.2});n.hedge([[-9,-31],[13,-31.6]],0,{h:1.4,w:.9})
    for(const u of [20.5,30.2]){const [x,z]=E.at(u,3.4);n.gun(x,z,88,FORE,{wood:'#6d7880',barrel:'#4c3f38'})}
    // Lamps of the forecourt.
    for(const [x,z] of [[34,-9],[35,16]])loose('#2f3634',IRON,()=>{k.cone(x,z,.12,.06,FORE,FORE+3.6,8);k.cone(x,z,.12,.26,FORE+3.6,FORE+4.2,6);k.cone(x,z,.3,.04,FORE+4.2,FORE+4.5,6)})
  })
  /* A bridge of stone with round arches, [a, b] its middle line, high: its deck at both ends and in the middle. */
  const vaulted=(a,b,w,c,y,crown,{pier=1.1,foot=SEA-1.5,spring=SEA-.1,ink='#9b8d7a'}={})=>{
    const f=face(a,b),l=f.long,top=u=>y+crown*(1-(2*u/l-1)**2),s=(l-1.6-pier*(c-1))/c,up=Array.from({length:17},(_,i)=>{const u=l*(1-i/16);return [u-l/2,top(u)-.12]}),holes=[],own=Array.from({length:c},(_,i)=>{const u=.8+s/2+i*(s+pier),h=Math.min(s/2,top(u-s/2)-.75-spring,top(u+s/2)-.75-spring);holes.push([[u-s/2-l/2,foot+.2],[u-s/2-l/2,spring],...Array.from({length:9},(_,j)=>{const t=Math.PI*(1-(j+1)/10);return [u+Math.cos(t)*s/2-l/2,spring+Math.sin(t)*h]}),[u+s/2-l/2,spring],[u+s/2-l/2,foot+.2]]);return [u,h]})
    k.using({ink,kind:RUBBLE},()=>k.plate(f.frame(l/2),[[-l/2,foot],[l/2,foot],...up],holes,w));const back=face(f.at(l,-w/2),f.at(0,-w/2)),front=f.part(0,l,w/2)
    loose('#b5a890',PLAIN,()=>{for(const [g,m] of [[front,u=>u],[back,u=>l-u]])for(const [u,h] of own)for(let j=0;j<10;j++){const p=t=>n.at(g,m(u)+Math.cos(t)*(s/2+.18),spring+Math.sin(t)*(h+.18),.04);k.beam(p(j/10*Math.PI),p((j+1)/10*Math.PI),.36,.1)}
      for(let i=0;i<16;i++){const u=l*i/16,v=l*(i+1)/16;for(const o of [-w/2,w/2])k.beam(n.at(f,u,top(u)-.04,o),n.at(f,v,top(v)-.04,o),.5,.24)}})
    loose('#a39b8d',PAVING,()=>{for(let i=0;i<16;i++){const u=l*i/16,v=l*(i+1)/16;k.quad(n.at(f,u,top(u),w/2),n.at(f,v,top(v),w/2),n.at(f,v,top(v),-w/2),n.at(f,u,top(u),-w/2))}})
    loose('#3f4a48',IRON,()=>{const e=Math.round(l/3);for(const o of [-w/2+.1,w/2-.1])for(let i=0;i<=e;i++){const u=l*i/e,v=l*(i+1)/e,[x,z]=f.at(u,o);k.cone(x,z,.09,.07,top(u),top(u)+1.1,6);k.cone(x,z,.11,.03,top(u)+1.1,top(u)+1.3,6);if(i<e)for(const h of [.5,1])k.beam(n.at(f,u,top(u)+h,o),n.at(f,v,top(v)+h,o),.05)}})
    return f
  }
  story(['River banks','Ufer'],['Walls of stone line the river through the middle of the town.','Mauern aus Stein fassen den Fluss mitten in der Stadt ein.'],()=>{
    const rim=p=>Math.abs(p[0])>EDGE||Math.abs(p[1])>EDGE,top=BANK+.07
    for(const [r,wide] of BANKS)for(let i=0;i<r.length;i++){
      const j=(i+1)%r.length,[a,b,c,d]=[r[i],r[j],wide[j],wide[i]];if(rim(a)&&rim(b))continue
      const flat=(p,q,s,t,y,ink,kind)=>loose(ink,kind,()=>{const l=[V(p,y),V(q,y),V(s,y),V(t,y)],up=(q[1]-p[1])*(s[0]-p[0])-(q[0]-p[0])*(s[1]-p[1]);k.polygon(up>0?l:l.reverse())}),mix=(p,q)=>[p[0]+(q[0]-p[0])*.17,p[1]+(q[1]-p[1])*.17]
      loose('#9b9284',RUBBLE,()=>{const f=[V(a,SEA-1.6),V(b,SEA-1.6),V(b,top),V(a,top)];k.quad(...f);k.quad(...[...f].reverse())});flat(a,b,mix(b,c),mix(a,d),top+.05,'#b7ad98',PLAIN);flat(a,b,c,d,top,'#7c8a4c',EARTH)
    }
    for(const r of HOLMS){k.using({ink:'#9b9284',kind:RUBBLE},()=>k.solid(r,SEA-1.6,BANK,{under:false}));k.using({ink:'#7c8a4c',kind:EARTH,loose:true},()=>k.lid(r,BANK+.03))}
  })
  story(['Stone bridges','Steinbrücken'],['A short bridge with two arches leads to the forecourt, and the street crosses the river on a long one with seven.','Eine kurze Brücke mit zwei Bögen führt zum Vorhof, und die Straße überquert den Fluss auf einer langen mit sieben.'],()=>{
    vaulted([40,3],[56.5,4],5.2,2,FORE,.1);vaulted([64.5,4],[82.5,-55],11,7,BANK+.12,1.2)
    vaulted([-124,23],[-103,-20],12,4,BANK+.12,.4);const f=face([3,53.4],[3,64.5]);loose('#8b8070',WOOD,()=>k.solid([f.at(0,1),f.at(f.long,1),f.at(f.long,-1),f.at(0,-1)],-.15,.05));rail(f,0,f.long,.05,.95);rail(f,0,f.long,.05,-.95)
  })
  /* ---- Life and town ---- */
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<16;i++){const [x,z]=i<9?[26+k.roll()*10,-10+k.roll()*28]:[-3+k.roll()*14,34+k.roll()*12];person(x,z,k.roll()*360,{coat:coats[i%5],y:i<9?FORE+.02:.03})}
  for(const [x,z,h] of [[-3,46,8],[11,44,9],[-9,42,7]])tree(x,z,{h})
  const over=(a,b,w)=>{const f=face(a,b);return (x,z)=>{const u=(x-a[0])*f.d[0]+(z-a[1])*f.d[1],o=(x-a[0])*f.n[0]+(z-a[1])*f.n[1];return u>0&&u<f.long&&Math.abs(o)<w/2}},decks=[over([64.5,4],[82.5,-55],14),over([-124,23],[-103,-20],15),over([40,3],[56.5,4],7)]
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>within(ROUND,x,z)||near(x,z)&&wet(x,z)||ground(x,z)<SEA+.6||decks.some(d=>d(x,z)),tree})
}

export const castle={
  id:'orebro',name:['Örebro Castle','Schloss Örebro'],place:['Sweden','Schweden'],spot:[15.2153,59.274],zero:28,dem:'orebro',usual:2025,seed:67,reach:180,sea:{y:SEA,ink:'#3b5058'},
  soil:{uGrass:'#728a45',uDry:'#8b9254',uSoil:'#827a5c',uRock:'#7c7c58',uTree:'#4a6030'},sun:[132,36],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The Renaissance castle on its island in the river, as restored around 1900.','Das Renaissanceschloss auf seiner Insel im Fluss, wie um 1900 restauriert.']]],
  home:[[0,11,2],62,12,112],cover:[[0,13,2],58,9,100],mini:{view:[[0,9,4],62,26,150],foot:-1},
  sights:[
    [['Entrance front','Eingangsfront'],[20,14,3],85,4,66],[['Portal with lions','Portal mit Löwen'],[20.5,6,2.9],80,4,19],[['South-western tower','Südwestturm'],[-16,18,29],205,6,70],[['West front','Westfront'],[-16,15,2],270,5,88],
    [['River bridge','Flussbrücke'],[52,4,-8],78,12,96],[['Court','Hof'],[0,12,4],100,62,48],[['Castle and town','Schloss und Stadt'],[0,0,0],215,30,300]
  ],
  cuts:[],
  story:[
    ['The castle was probably founded in the early 14th century on an islet in the river Svartån, close to Lake Hjälmaren, to control an important trade route. It was a rectangle of walls with two corner towers and a small gate tower, and later in the same century a hall of three storeys and more wings were added.','Die Burg wurde wohl im frühen 14. Jahrhundert auf einer kleinen Insel in der Svartån nahe dem See Hjälmaren gegründet, um einen wichtigen Handelsweg zu beherrschen. Sie war ein Mauerrechteck mit zwei Ecktürmen und einem kleinen Torturm, noch im selben Jahrhundert kamen ein dreigeschossiger Saalbau und weitere Flügel hinzu.'],
    ['From the 1570s until 1627 it was rebuilt as a palace of four wings with round gun towers at the corners. In August 1810 the Swedish estates met in Örebro and elected the French marshal Bernadotte heir to the throne. A thorough restoration in 1897 to 1900 gave the castle its present look.','Von den 1570er Jahren bis 1627 wurde sie zu einem vierflügeligen Schloss mit runden Geschütztürmen an den Ecken umgebaut. Im August 1810 traten die schwedischen Stände in Örebro zusammen und wählten den französischen Marschall Bernadotte zum Thronfolger. Eine gründliche Restaurierung von 1897 bis 1900 gab dem Schloss sein heutiges Aussehen.']
  ],
  themes:[],
  sources:[['lex.dk: Örebro','https://lex.dk/%C3%96rebro'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Castle, towers, court, island and river follow the outlines in OpenStreetMap. Heights were read from photographs of the east, west and south fronts by the diameters of the towers, and windows, gables, portal and roofs drawn after them. Expected error of the heights: about one to two metres. The north front and the walls of the court are filled in after the rest. The houses of the town stand on their real outlines, their heights are partly recorded and partly estimated, and their windows and colours are only a likeness.','Schloss, Türme, Hof, Insel und Fluss folgen den Umrissen in OpenStreetMap. Die Höhen sind mit den Durchmessern der Türme aus Fotografien der Ost-, West- und Südfront abgelesen, Fenster, Giebel, Portal und Dächer danach gezeichnet. Erwarteter Fehler der Höhen: etwa ein bis zwei Meter. Die Nordfront und die Wände des Hofes sind nach dem Übrigen ergänzt. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind teils verzeichnet, teils geschätzt, ihre Fenster und Farben nur sinngemäß.'],
  land,build
}
