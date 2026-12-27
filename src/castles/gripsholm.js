import {BRICK as BRICKS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'
import {drawTown,townOf} from './town.js'
import around from './towns/gripsholm.js'

// Gripsholm. Outlines from OpenStreetMap in metres around 17.219 E, 59.256 N. Heights fitted to photographs from the east and the south with the corners
// of the plan, windows from photographs of the fronts and both courts. Level 0 is the lawn in the south, about 2.5 m above Lake Mälaren.
const SEA=-2.5,YARD=1.4,EAVES=18,RIDGE=24
const court=[[43,25],[37.5,10.3],[47,8.1],[56.3,8.5],[60.2,16.7],[58.5,27.4],[44.9,26.6]]
const shell=[[24.8,14.6],[31.5,30.7],[40.5,38.6],[53.5,40.2],[66,42],[70.3,34.5],[75,14.9],[70.4,7.3],[64,0],[60.2,-5],[48.1,-4.6],[31.5,.5],[24,5]]
const front=[[48.1,-4.6],[18.7,-36],[12.7,-40.3],[2.7,-30.1],[-6.1,-38.3],[-20.8,-23],[-9.1,-9.8],[-1.6,-15.5],[15.4,6.8],[24,5],[31.5,.5]]
const whole=[[29.3,-41.4],[32.5,-45.5],[-.7,-66.2],[-33.2,-30],[7.4,19.8],[17.4,11.4],[24.8,14.6],[31.5,30.7],[40.5,38.6],[53.5,40.2],[50.5,61.7],[62.1,63.5],[66,52],[70.3,34.5],[75,14.9],[70.4,7.3],[60.2,-5]]
const isle=[[87,-19],[54,-54],[51,-60],[39,-64],[31,-76],[25,-82],[-1,-83],[-53,-45],[-80,-19],[-89,-11],[-91,1],[-88,11],[-80,25],[-62,30],[-55,37],[-50,47],[-45,68],[-49,71],[-52,76],[-52,84],[-48,94],[-41,98],[-30,98],[-4,111],[0,121],[11,120],[23,117],[34,120],[43,128],[54,130],[60,128],[68,117],[68,106],[78,99],[95,92],[103,76],[105,51],[112,44],[110,36],[104,31],[103,2]]
const GATE=[-22.3,-42.1]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const town=townOf(around)
export function land(x,z,natural){
  if(within(isle,x,z)){
    if(within(whole,x,z)||within(shell,x,z))return within(front,x,z)?YARD-.05:-.6
    const lawn=SEA+.5+(z<-20&&x>0?1.5:2)*soft(far(isle,x,z),1,12);return lawn+(1.3-lawn)*(1-soft(Math.hypot(x-GATE[0]+5,z-GATE[1]+4),7,17))
  }
  const d=far(isle,x,z)
  if(d>5&&town.dry(x,z)||natural>SEA+2.5&&d>60)return Math.max(d>60?natural:Math.min(natural,.5),SEA+.8)
  return SEA-.8-Math.min(3,d*.2)
}
const BRICK='#b08468',PALE='#c39f88',RED='#bb7466',PAINT='#b0604e',LIME='#e2d9c6',STONE='#a59a8c',SHEET='#4c4e52',TILE='#8d5a48',COPPER='#7d938a',DARK='#565f60',WHITE='#ece7da',TIMBER='#7d5637',SAND='#a89d88'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:LIME,roof:SHEET,metal:'#33383a'}),{rows,ledge,block,arch,loose,hood}=m,n=nordic(k,m,{brick:BRICK,pale:LIME,copper:COPPER,tile:TILE,gold:'#c9a44a'}),{person,banner,boat,tree}=props(k,ground)
  const {scrolled}=renaissance(k,m,n,{stone:SAND,brick:RED,roof:COPPER,turn:0}),story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=(ink,draw)=>k.using({ink,kind:ink===PAINT||ink==='#a47443'?PLASTER:BRICKS},draw)
  const V=([x,z],y)=>[x,y,z],mid=(p,q,t=.5)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  /* ---- Windows and small parts ---- */
  const none={n:1,kind:'rect',over:false,sill:false,rim:0},IRONS='#4a423c'
  const dark={...none,w:1.3,h:2,frame:[IRONS,.09],bars:[3,4,IRONS],deep:.35},white={...none,w:1.4,h:2.7,frame:[WHITE,.13],bars:[2,4,WHITE],deep:.25},low={...white,h:1.6,bars:[2,2,WHITE]},hole={...none,w:.5,h:.6,back:'dark',deep:.6},eye={...dark,w:1,h:1.1,bars:[2,2,IRONS],field:BRICK,arch:'#8f5c48',rise:.35,thick:.25},door=(o={})=>({...none,w:1.6,h:2.7,kind:'round',back:'door',deep:.5,...o})
  const bow=(f,y,list,o={})=>n.bowed(f,y,list,{...eye,...o})
  const disc=(f,u,y,r,ink=LIME,out=.04)=>loose(ink,PLAIN,()=>n.sheet(f,Array.from({length:16},(_,i)=>[u+Math.cos(i*.3927)*r,y+Math.sin(i*.3927)*r]),out))
  const discs=(f,y,list,r=.45)=>list.forEach(u=>disc(f,u,y,r))
  const half=(f,u,y,r,out=.05)=>loose(LIME,PLAIN,()=>n.sheet(f,Array.from({length:9},(_,i)=>[u+Math.cos(i/8*Math.PI)*r,y+Math.sin(i/8*Math.PI)*r]),out))
  /* Ivy as leaves on a wall from u0 to u1, high(u) its upper edge. */
  const ivy=(f,c,u0,u1,high,y0=-.6,out=.06)=>{for(let i=0;i<c;i++){const u=u0+k.roll()*(u1-u0),y=y0+(high(u)-y0)*k.roll()**.8,q=.17+k.roll()*.2,t=k.roll();loose(['#4d6a34','#5b7a3c','#42592e','#678a45'][i%4],LEAVES,()=>n.sheet(f,[[u-q,y+q*(t-.5)],[u+q*(t-.5),y-q],[u+q,y+q*(.5-t)],[u+q*(.5-t),y+q]],out+k.roll()*.12))}}
  const plane=(ink,kind,...q)=>k.using({ink,kind},()=>{const [a,b,c]=q,y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(y>0?q:[...q].reverse())})
  /* A hipped roof over a block: a to b its front seen from outside, h0 and h1 how far the ridge ends inside the ends. */
  const hip=(a,b,deep,y,top,h0,h1,ink=TILE,kind=TILES,over=.4)=>{const f=face(a,b),L=f.long,c=(u,d)=>f.at(u,d),r0=V(c(h0,-deep/2),top),r1=V(c(L-h1,-deep/2),top),A=V(c(-over,over),y),B=V(c(L+over,over),y),C=V(c(L+over,-deep-over),y),D=V(c(-over,-deep-over),y)
    plane(ink,kind,A,B,r1,r0);plane(ink,kind,C,D,r0,r1);if(h0)plane(ink,kind,D,A,r0);if(h1)plane(ink,kind,B,C,r1)
    loose('#5b4a42',PLAIN,()=>{k.beam(r0,r1,.3,.22);for(const [p,q] of [[A,r0],[D,r0],[B,r1],[C,r1]])k.beam(p,q,.24,.18);k.beam(A,B,.2,.22);k.beam(C,D,.2,.22);k.beam(D,A,.2,.22);k.beam(B,C,.2,.22)})}
  const stack=(p,turn,y,top,ink=BRICK,o={})=>n.stack(...p,turn,y,top,{l:1.1,w:.8,ink,...o})
  /* Gable of a dormer in the wall, with shoulders and a round top. */
  const crow=(f,u,y,{w=2.7,h=4.4,ink=BRICK}={})=>{const g=f.part(u-w/2,u+w/2,.06);brick(ink,()=>{k.solid([g.at(0),g.at(w),g.at(w,-.5),g.at(0,-.5)],y-.4,y+h*.42,{under:false,openings:rows(g,[[y+.15,[w/2],{...dark,w:1.4,h:1.35,bars:[4,3,IRONS]}]])});k.plate(g.frame(w/2,-.25),[[-w/2,y+h*.42],[w/2,y+h*.42],[w/2,y+h*.52],[w*.3,y+h*.6],[w*.24,y+h*.74],[w*.17,y+h*.78],...Array.from({length:7},(_,i)=>[Math.cos(i/6*Math.PI)*w*.17,y+h*.85+Math.sin(i/6*Math.PI)*w*.17]),[-w*.17,y+h*.78],[-w*.24,y+h*.74],[-w*.3,y+h*.6],[-w/2,y+h*.52]],[],.5)});disc(g,w/2,y+h*.62,.22);loose('#9c6f58',PLAIN,()=>{block(g,-.08,w+.08,y+h*.42,y+h*.46,.1);block(g,w*.2,w*.8,y+h*.57,y+h*.6,.08)})
    k.using({ink:SHEET,kind:PLAIN},()=>k.roof(n.inwards(g,w/2,-2.3),4,w*.7,y+h*.35,h*.22,{over:.1,gable:{ink:SHEET,kind:PLAIN}}))}

  /* ---- The inner castle ---- */
  const F=Object.fromEntries([['sw',0],['s',2],['e',5],['e2',6],['n',10]].map(([id,i])=>[id,face(shell[i],shell[(i+1)%13])])),C=court.map((p,i)=>face(court[(i+1)%7],p))
  story(['Residential wings','Wohnflügel'],['Gustav Vasa had the present castle built from 1537: four round towers joined by lower wings around a bent court.','Gustav Wasa ließ das heutige Schloss ab 1537 bauen: vier runde Türme, verbunden durch niedrigere Flügel um einen geknickten Hof.'],()=>{
    const {sw,s,e,e2,n:nn}=F
    brick(BRICK,()=>k.solid(shell,-1,EAVES,{under:false,holes:[court],
      openings:[
        ...bow(sw,15.2,[3.4,6,8.6,11.2,13.6]),...rows(sw,[[13.4,[4.8,9.9,12.6],hole],[10.8,[4.2,8,12],dark],[6.6,[5,9.4,12.8],{...dark,h:1.7}],[3,[7.2],{...dark,h:1.4}],[1,[10.5],hole]]),
        ...bow(s,15,[1.9,5.4,9.2]),...rows(s,[[13.6,[2.6,6.4],hole],[10,[1.4,5,9],dark],[6.4,[1.2,6.6],{...dark,h:1.7}],[-.2,[8.9],door({w:1.1,h:2.2,kind:'rect'})]]),
        ...rows(e,[[14.8,[5.7],{...dark,w:1.1,h:1.4}],[14.8,[9.6,13],{...dark,h:1.5,frame:[WHITE,.1],bars:[2,3,WHITE]}],[10.2,[1.6],{...white,w:1.7,bars:[3,5,WHITE]}],[10.4,[9.8,13.4],{...dark,h:2.2}],[10.8,[4.6],{...dark,w:1,h:1.3}],[8.6,[4.6,6.4],{...dark,w:.9,h:1.1}],[5.8,[1.5],white],[6.6,[4.6,8.4,12.4],{...dark,w:1,h:1.2}],[4.2,[13.8],{...dark,w:.9,h:1}],[-.2,[4],door({w:1.9,h:3})]]),...bow(e,12.9,[2.6,11.6],{w:.7,h:.8}),
        ...rows(e2,[[10.4,[4.4],dark],[6.4,[4.4],{...dark,w:1}]]),
        ...bow(nn,14.6,[5.4,9,12.4]),...rows(nn,[[12.6,[9.3],hole],[9.6,[3,7.6],{...dark,h:2.2,frame:[WHITE,.09],bars:[3,4,WHITE]}],[6.5,[12.6,13.6],{...dark,w:.7,h:1.1}],[YARD+.05,[4.5],{...hole,w:.9,h:1}],[YARD+.05,[15],door({w:2.2,h:3.2,back:'dark',deep:2})]])],
      yard:C.flatMap((f,i)=>{
        const L=f.long,c=i===6?[]:i===0?[2.4,6.3,10.2,13.8]:i===5?[2.2,6,9.8,12.4]:[2.4,L-2.6]
        return [...rows(f,[[YARD+13.4,c,{...dark,w:1.2,h:1.7,frame:[WHITE,.08],bars:[2,3,WHITE]}],[YARD+9,c,{...dark,w:1.4,h:2.6}],...(i===5?[]:[[YARD+.05,i===6?[]:[L/2],door({w:1.4,h:2.2,back:i%2?'dark':'door'})]])]),...bow(f,YARD+4.7,i===5?c.slice(0,3):c,{w:1.5,h:2.2,rise:.5,field:'#dccfb8'}),...(i===5||i===6?[]:bow(f,YARD+2.6,c,{w:1.3,h:1.2,field:'#dccfb8'})),...(i===5?rows(f,[[YARD+.05,[10],door({w:1.7,h:2.2})]]):[])]})}))
    for(const [f,y,l] of [[sw,11.7,[2.4,6.2,10]],[sw,8.9,[2.8,8.4]],[s,11,[3.3,7.2]],[s,8.6,[2.6,3.9,5.2,8]],[e,16.3,[3.4,4.1]],[e,13.6,[4.4,15]],[e,10.6,[7.8]],[e,8.4,[3.2]],[nn,10.6,[5.4]],[nn,9.6,[11,12.4]],[nn,12.6,[13.4]]])discs(f,y,l,.42)
    for(const f of [sw,s,e,e2,nn])loose('#94664f',PLAIN,()=>{ledge(f,0,f.long,EAVES-.4,.4,.2);ledge(f,0,f.long,14.2,.12,.06)})
    for(const f of C)loose(LIME,PLAIN,()=>{ledge(f,0,f.long,YARD+12.4,.45,.05);ledge(f,0,f.long,EAVES-.45,.45,.25)}),loose('#94664f',PLAIN,()=>ledge(f,0,f.long,YARD+8,.14,.07))
    // Gutter pipes in the court, corbels beside the clock tower.
    loose('#33383a',IRON,()=>{for(const p of court.slice(2,5)){const q=mid(p,[49,17],.02);k.cone(...q,.09,.09,YARD,EAVES-.4,6)}});loose(BRICK,PLASTER,()=>{for(let i=0;i<5;i++)block(nn,13.6+i*.75,13.95+i*.75,15.4,16.2,.5,-.1,.05);block(nn,13.4,17.4,16.2,18.6,.55)})
    for(const [f,l] of [[e,[4,9.6,15.4]],[s,[5.2]],[sw,[4.6,12]],[nn,[4,8.6]]])for(const u of l)crow(f,u,EAVES)
    k.using({ink:'#a09a90',kind:PAVING,loose:true},()=>k.lid(court,YARD))
  })
  const r1=[32.4,8],r2=[37.6,31.5],r3=[63,33.5],r4=[67,13],r5=[61,2.2],r6=[46.5,1.8]
  story(['Roofs','Dächer'],['Dark sheet metal covers the four wings, with small brick gables along the eaves. Gripsholm was heavily restored in the 1890s.','Dunkles Blech deckt die vier Flügel, mit kleinen Backsteingiebeln an den Traufen. Gripsholm wurde in den 1890er Jahren stark restauriert.'],()=>{
    const R=p=>V(p,RIDGE),out=grow(shell,.4),inn=court.map(([x,z])=>{const c=[49.5,17],l=Math.hypot(x-c[0],z-c[1]);return [x+(c[0]-x)/l*.4,z+(c[1]-z)/l*.4]}),O=i=>V(out[i],EAVES-.05),I=i=>V(inn[i],EAVES-.05)
    const list=[[O(0),O(1),r1,r2],[O(1),O(2),r2,r2],[O(2),O(4),r2,r3],[O(4),O(5),r3,r3],[O(5),O(6),r3,r4],[O(6),O(7),r4,r4],[O(7),O(9),r4,r5],[O(9),O(10),r5,r6],[O(10),O(11),r6,r1],[O(11),O(0),r1,r1],
      [I(1),I(0),r1,r2],[I(0),I(6),r2,r2],[I(6),I(5),r2,r3],[I(5),I(4),r3,r4],[I(4),I(3),r4,r5],[I(3),I(2),r5,r6],[I(2),I(1),r6,r1]]
    const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
    for(const [a,b,c,d] of list){const p=R(c),q=R(d);if(c===d)plane(SHEET,PLAIN,a,b,p);else{plane(SHEET,PLAIN,a,b,q);plane(SHEET,PLAIN,a,q,p)}
      loose('#3c3e42',PLAIN,()=>{const w=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/1.3));for(let i=0;i<=w;i++){const s=lerp(a,b,i/w),e=lerp(p,q,i/w);k.beam([s[0],s[1]+.03,s[2]],[e[0],e[1]+.03,e[2]],.05,.07)}k.beam(a,b,.16,.14)})}
    loose('#3c3e42',PLAIN,()=>{const l=[r1,r2,r3,r4,r5,r6];l.forEach((p,i)=>k.beam(R(p),R(l[(i+1)%6]),.28,.18))})
    const {sw,s,e,n:nn}=F;for(const [f,u,o,y] of [[nn,6.4,-1.2,22],[nn,11,-1.2,22.2],[nn,2,-1.4,21.8],[s,1.6,-1.2,21],[s,9.6,-1.2,21],[e,12.6,-3,24.6],[sw,16,-1.4,23.4],[sw,1.6,-1.6,23.4],[e,7,-5,25.4]])stack(f.at(u,o),f.turn,EAVES,y)
    for(const t of [.3,.36,.7])stack(mid(r2,r3,t),90,RIDGE-1.4,26.2,'#8d6552')
  })
  story(["Queen's wing",'Flügel der Königin'],['The tall block in the south was added in the 1690s.','Der hohe Bau im Süden kam in den 1690er Jahren hinzu.'],()=>{
    const ring=[[53.5,40.2],[50.5,61.7],[62.1,63.5],[63.6,56.7],[64.5,42]],[w,s,e,e2]=ring.map((p,i)=>face(p,ring[(i+1)%5])),TOP=25
    const bay=(l,o=[])=>[[21,l,{...white,w:1.5,h:3}],[16.7,l,low],[10.8,l,{...white,h:3}],[6.6,l,low],[1.2,l,low],...o]
    brick('#b8876c',()=>k.solid(ring,-1,TOP,{under:false,openings:[...rows(w,bay([2.6,6.7,10.8,14.9,19])),...rows(s,[[21,[2.2,9.3],{...white,w:1.6,h:3.1}],[16.7,[2.2,9.3],{...low,w:1.5}],[10.8,[2.2,9.3],{...white,w:1.6,h:3.1}],[.9,[2.5,6.2],{...low,w:1.2,h:1.7,bars:[3,4,WHITE]}]]),...rows(e,bay([3.2])),...rows(e2,[[21,[5],white]])]}))
    for(const f of [w,s,e,e2])loose(WHITE,PLAIN,()=>{ledge(f,0,f.long,TOP-1,.35,.18);ledge(f,0,f.long,TOP-.55,.6,.5)});loose('#33383a',IRON,()=>{for(const p of [s.at(.15,.15),s.at(s.long-.15,.15)])k.cone(...p,.09,.09,0,TOP-.8,6)})
    hood(ring,[[-.55,TOP+.05],[1,TOP+.6],[4.6,TOP+2.4]],{ink:SHEET,seams:1.1,cap:true});loose(WHITE,PLAIN,()=>{const f=s.part(4.6,6.6,-2.6);k.solid([f.at(0),f.at(1.6),f.at(1.6,-1.6),f.at(0,-1.6)],TOP+.8,TOP+2.6,{under:false});n.sheet(f,[[.3,TOP+1.5],[1.3,TOP+1.5],[1.3,TOP+2.4],[.3,TOP+2.4]],.04)})
    // Ivy at the foot.
    ivy(s,1500,.1,11.6,u=>u<1.9||u>3.2&&u<5.5||u>7?3.4:.7);ivy(F.s,1300,.1,7.9,u=>2+1.6*Math.sin(u*1.3)+(u<3.4?2:0))
  })

  /* ---- Towers ---- */
  const ring=(x,z,r,y,h,out,ink=LIME)=>loose(ink,PLAIN,()=>{k.cone(x,z,r+out*.4,r+out,y,y+h*.6,40,{under:true});k.cone(x,z,r+out,r+out,y+h*.6,y+h,40,{under:false})})
  const band=(x,z,r,y,h,ink=LIME)=>loose(ink,PLAIN,()=>k.cone(x,z,r+.05,r+.05,y,y+h,40)),around=(x,z,r,c,draw,w=2)=>{for(let i=0;i<c;i++)draw(side(x,z,r,i*360/c,w),w/2)}
  const ball=(r,y)=>[[r*.35,y-r],[r*.85,y-r*.5],[r,y],[r*.85,y+r*.5],[r*.3,y+r]]
  const tall={...white,w:1.6,h:3.2,field:RED,arch:'#96594e',rise:.55,thick:.3}
  const flue=(x,z,r,b,y,h)=>{const [a,c]=side(x,z,r,b,1).at(.5,-.6);loose('#3b3c3c',PLAIN,()=>k.solid([[a-.45,c+.45],[a+.45,c+.45],[a+.45,c-.45],[a-.45,c-.45]],y,y+h))}
  story(['Griptornet','Griptornet'],['The mightiest of the four towers stands between both courts and carries the clock. Its name recalls Bo Jonsson Grip, who founded the first castle about 1380.','Der mächtigste der vier Türme steht zwischen den beiden Höfen und trägt die Uhr. Sein Name erinnert an Bo Jonsson Grip, der um 1380 die erste Burg gründete.'],()=>{
    const [x,z]=[24.3,5.8],r=9,b=8.1
    brick(BRICK,()=>{n.round(x,z,r,-1,21.4,[[345,[[10.4,{...dark,w:1.6,h:2.2,field:BRICK,arch:'#8f5c48',rise:.4,thick:.3},true],[8.8,{...dark,w:1,h:.7}],[15.6,eye,true]]],[310,[[10.2,{...dark,w:1.4,h:2}],[YARD+.2,{...hole,h:1.1}]]],[20,[[15.6,eye,true]]],[275,[[15.6,eye,true],[10.2,dark]]],[235,[[15.4,eye,true],[11,dark],[7,{...dark,h:1.4}]]],[205,[[15.4,eye,true]]]],{n:44})
      n.round(x,z,b,21.4,31.4,[[330,[[22.6,{...dark,field:BRICK,arch:'#8f5c48',rise:.4,thick:.25,h:1.5},true]]],[0,[[22.6,{...eye,h:1.4},true],[27.3,{...eye,w:.8},true]]],[290,[[22.6,{...eye,h:1.4},true],[27.3,{...eye,w:.8},true]]],[250,[[22.6,{...eye,h:1.4},true]]],[210,[[22.6,{...eye,h:1.4},true],[27.3,{...eye,w:.8},true]]]],{n:40})})
    around(x,z,r,24,(f,u)=>{half(f,u,19,.88);loose('#94664f',PLAIN,()=>arch(f,u,18.9,19,.95,.2,.12,7))},2.1);ring(x,z,r,20.7,.7,.45);loose('#8b6f5e',PLAIN,()=>k.cone(x,z,r+.45,b,21.4,21.9,40));band(x,z,b,28.9,.55);ring(x,z,b,30.3,1.3,.95)
    for(const y of [13.2,17.6])band(x,z,r,y,.16,'#94664f');band(x,z,b,25,.14,'#94664f')
    for(const a of [328,322,358,290])disc(side(x,z,r,a,1),.5,11.5,.48)
    // The clock looks to the outer court.
    for(const a of [318,40]){const f=side(x,z,b,a,2.6);disc(f,1.3,27.2,1.25,'#5a5148',.2);disc(f,1.3,27.2,1.1,'#25282a',.24);loose('#cbb374',PLAIN,()=>{for(let i=0;i<12;i++){const t=i*.5236;k.beam(n.at(f,1.3+Math.sin(t)*.78,27.2+Math.cos(t)*.78,.28),n.at(f,1.3+Math.sin(t)*1,27.2+Math.cos(t)*1,.28),.08)}k.beam(n.at(f,1.3,27.2,.3),n.at(f,1.3+.5,27.2+.35,.3),.1);k.beam(n.at(f,1.3,27.2,.3),n.at(f,1.3-.15,27.2+.85,.3),.08)})}
    n.turned(x,z,[[8.9,31.6],[7.9,32],[7.95,33.2],[7.6,34.9],[6.8,36.7],[5.5,38.4],[3.8,39.8],[2.7,40.4]],{n:36,ink:DARK,seams:36})
    for(const a of [300,60,180])flue(x,z,8.9,a,31.5,3.4)
    loose(DARK,PLAIN,()=>{k.cone(x,z,2.75,2.75,40.3,41,16);for(let i=0;i<8;i++){const f=side(x,z,2.25,i*45,.5),[a,c]=f.at(.25,-.15);k.cone(a,c,.24,.24,41,44.6,8)}k.cone(x,z,2.5,2.9,44.6,45.2,20,{under:true})});around(x,z,2.35,8,(f,u)=>loose(DARK,PLAIN,()=>arch(f,u,44.1,44.1,.62,.4,.1,6,-.4)),1.7)
    n.turned(x,z,[[2.95,45.2],[2.2,45.7],[1.5,46.5],[.95,47.6],[.6,49],[.4,50]],{n:20,ink:COPPER});n.turned(x,z,ball(.62,50.6),{n:12,ink:COPPER});n.vane(x,z,51,4.4)
  })
  story(['Fängelsetornet','Fängelsetornet'],['The name means prison tower. The castle served several times as a prison for members of the royal family.','Der Name bedeutet Gefängnisturm. Das Schloss diente mehrmals als Gefängnis für Mitglieder der Königsfamilie.'],()=>{
    const [x,z]=[35.3,35.3],r=6.2,col=[[21,{...dark,h:2.1,w:1.5,field:BRICK,arch:'#8f5c48',rise:.4,thick:.3},true],[16.6,eye,true],[11.7,{...dark,h:2.2}],[6.7,{...dark,h:1.8}]]
    brick(BRICK,()=>n.round(x,z,r,-1,25,[[205,col],[245,col],[165,col.slice(1)],[225,[[15,{...eye,w:.7,h:.8},true]]],[272,col.slice(0,3)],[185,[[15,{...eye,w:.7,h:.8},true]]]],{n:40}))
    band(x,z,r,19,.6);band(x,z,r,17.9,.14,'#94664f');band(x,z,r,24,.3,'#94664f');ring(x,z,r,24.6,.55,.55,'#c9b7a0');for(const a of [218,232,194,257])disc(side(x,z,r,a,1),.5,12.7,.5)
    around(x,z,r,16,(f)=>loose('#33302d',PLAIN,()=>n.sheet(f,[[.32,23.3],[.68,23.3],[.68,23.8],[.32,23.8]],.04)),1)
    n.turned(x,z,[[6.9,25.1],[5.9,26],[4.4,28],[3.2,30.1],[2.4,31.3]],{n:32,ink:COPPER,seams:26})
    n.turned(x,z,[[2.45,31.2],[2.2,31.5],[2.1,31.9],[2.05,35.6],[2.5,35.9],[2.55,36.3]],{n:8,ink:'#6a4a40',turn:22.5});for(let i=0;i<8;i++){const f=side(x,z,2.02*Math.cos(.3927),i*45,1.4);loose('#4d342d',PLAIN,()=>{n.sheet(f,[[.4,32.3],[1,32.3],[1,34.4],[.7,34.8],[.4,34.4]],.06);arch(f,.7,32.3,34.4,.32,.14,.1,6)});loose('#7d5b4d',PLAIN,()=>block(f,-.12,.08,31.9,35.6,.12))}
    n.turned(x,z,[[2.6,36.3],[2.3,36.7],[2.1,37.7],[1.5,38.8],[.7,39.5],[.45,40.4],[.2,42]],{n:16,ink:DARK});n.turned(x,z,ball(.4,42.4),{n:10,ink:DARK});n.vane(x,z,42.7,4)
  })
  story(['South-eastern tower','Südostturm'],['The painted tower in the south-east is the widest of the four. Its drum steps back twice and carries a wreath of white half circles.','Der gestrichene Turm im Südosten ist der breiteste der vier. Sein Schaft tritt zweimal zurück und trägt einen Kranz weißer Halbkreise.'],()=>{
    const [x,z]=[68.3,44.7],a=10.3,b=9.3,c=8.4,eyes={...eye,field:RED,arch:'#96594e',w:1.1,h:1.5}
    brick(RED,()=>{n.round(x,z,a,-1,19.8,[[112,[[10.8,tall,true],[6.2,{...white,w:1.4}],[-.4,{...none,w:2.2,h:2.4,back:'door',deep:.4}]]],[88,[[10.8,tall,true],[6.2,white]]],[62,[[10.8,tall,true],[16.8,{...dark,w:1.3,h:1.7}]]],[92-14,[[15.9,{...hole,h:1}]]],[140,[[10.8,tall,true],[6.2,white]]],[166,[[10.8,tall,true]]],[40,[[10.8,tall,true],[6.2,white]]]],{n:44})
      n.round(x,z,b,19.8,23,[[70,[[21.6,{...hole,w:.6}]]],[130,[[21.6,{...hole,w:.6}]]]],{n:40})
      n.round(x,z,c,22.8,29.4,[[66,[[25.6,eyes,true]]],[150,[[25.6,eyes,true]]],[20,[[25.6,eyes,true]]]],{n:40})})
    ring(x,z,a,19.2,.75,.4);loose(RED,PLASTER,()=>{k.cone(x,z,a+.4,b,19.95,20.4,40);k.cone(x,z,b,c,23,23.12,40)});around(x,z,c,20,(f,u)=>half(f,u,23.15,1),2);band(x,z,a,15.2,.14,'#96594e');ring(x,z,c,28.3,1.2,.9)
    for(const q of [44,88,108,128,172,0,260,290,320])disc(side(x,z,c,q,1.6),.8,26.6,.72);for(const q of [98,103,73,77,126,152])disc(side(x,z,a,q,1),.5,12.2,.46)
    n.turned(x,z,[[9.2,29.5],[8.2,29.9],[7.8,31.3],[6.8,33],[5.4,34.5],[3.6,35.6]],{n:36,ink:'#8d9f97',seams:32})
    n.turned(x,z,[[2.9,35.4],[2.8,36.6],[3.7,36.9],[3.75,37.1],[2.6,37.6],[1.4,38.6],[.8,39.6],[.45,40.4]],{n:8,ink:DARK,turn:22.5});n.turned(x,z,ball(.75,41.1),{n:14,ink:COPPER});n.turned(x,z,ball(.4,42.6),{n:10,ink:COPPER});n.vane(x,z,42.9,4.8)
    for(const q of [30,42,282,296])flue(x,z,9.1,q,29.4,3)
  })
  story(['North-eastern tower','Nordostturm'],['The round tower towards the town carries a swelling copper dome. Gustav III had a small theatre built into one of the towers in the 1780s.','Der Rundturm zur Stadt hin trägt eine geschwungene Kupferhaube. Gustav III. ließ in den 1780er Jahren in einen der Türme ein kleines Theater einbauen.'],()=>{
    const [x,z]=[66.6,.1],r=8.2,up={...dark,w:1.3,h:2,field:BRICK,arch:'#8f5c48',rise:.4,thick:.3,frame:[WHITE,.09],bars:[2,3,WHITE]}
    brick(BRICK,()=>n.round(x,z,r,-1,25,[[18,[[20.6,up,true],[14.8,up,true],[10.2,dark]]],[48,[[20.6,up,true],[14.8,up,true],[10.2,dark],[5.6,white]]],[84,[[20.6,up,true],[14.8,up,true],[10.2,{...white,h:2}]]],[118,[[20.6,up,true],[14.8,up,true],[5.6,white]]],[340,[[20.6,up,true],[14.8,up,true]]]],{n:42}))
    band(x,z,r,18.2,.7);band(x,z,r,13.2,.14,'#94664f');ring(x,z,r,24.1,1.1,.75);for(const a of [66,102,33,110])disc(side(x,z,r,a,1),.5,11.2,.5)
    n.turned(x,z,[[8.8,25.2],[7.6,25.6],[6.5,26.2],[6.35,27],[6.6,28.4],[6.3,30],[5.3,31.6],[3.7,32.8],[2,33.4],[1.5,34],[1.45,34.7],[2,35.3],[2.2,36],[1.9,36.8],[1.1,37.4],[.6,38.4],[.4,39.6]],{n:36,ink:DARK,seams:30});n.turned(x,z,ball(.55,40.1),{n:12,ink:COPPER});n.vane(x,z,40.5,4.4)
  })

  /* ---- The outer court ---- */
  const sash={...white,w:1.35,h:2.6,bars:[2,4,WHITE]},square={...dark,w:1.2,h:1.7,frame:['#4a2d28',.1],bars:[2,3,'#4a2d28']}
  const hut=(f,u,y,{w=1.5,h=1.3,ink=PAINT,back=2.2,deep=.6,glass=WHITE}={})=>{const g=f.part(u-w/2,u+w/2,-deep);loose(ink,PLAIN,()=>k.solid([g.at(0),g.at(w),g.at(w,-back),g.at(0,-back)],y,y+h,{under:false}));loose('#2c3338',PLAIN,()=>n.sheet(g,[[.2,y+.35],[w-.2,y+.35],[w-.2,y+h-.05],[.2,y+h-.05]],.03));loose(glass,PLAIN,()=>{k.beam(n.at(g,w/2,y+.35,.05),n.at(g,w/2,y+h-.05,.05),.07);for(const a of [.2,w-.2])k.beam(n.at(g,a,y+.35,.05),n.at(g,a,y+h-.05,.05),.08);for(const b of [.35,h/2+.15,h-.05])k.beam(n.at(g,.2,y+b,.05),n.at(g,w-.2,y+b,.05),.07)});k.using({ink:TILE,kind:TILES},()=>k.roof(n.inwards(g,w/2,-back/2),back+.3,w,y+h,w*.42,{over:.15,gable:{ink,kind:PLAIN}}))}
  story(['Wing on the lake','Flügel am See'],['The outer castle holds remains of the medieval building. This wing of pale brick faces the bay and the town of Mariefred.','Die Vorburg enthält Reste des mittelalterlichen Baus. Dieser Flügel aus hellem Backstein blickt auf die Bucht und die Stadt Mariefred.'],()=>{
    const f=face([60.2,-5],[29.3,-41.4]),d=9.5,g=face(f.at(f.long,-d),f.at(0,-d)),one=(u,v)=>[f.at(u),f.at(v),f.at(v,-d),f.at(u,-d)],step=11.5,us=[15,19.4,23.8,28.2,32.6,37,41.4,45.4]
    brick('#a97c66',()=>k.solid(one(0,step),-2,8.8,{under:false,openings:[...rows(f,[[6,[4,8],{...sash,h:2}],[2.4,[4,8],{...sash,h:2}]]),...rows(g,[[6,[f.long-9.8,f.long-7],{...dark,h:2}],[2.2,[f.long-9.8,f.long-7],{...dark,h:2.1}]])]}))
    brick(PALE,()=>k.solid(one(step,f.long),-2,10.8,{under:false,openings:[...rows(f,[[7.4,us,sash],[2.6,us,sash],[-.4,[21.5,35],{...hole,w:.9}]]),...rows(g,[[7.4,[3.6,7.8,12,16.2,20.4,24.6,28.8,33],sash],[2.8,[3.6,7.8,12,16.2,20.4,24.6,28.8],sash],[YARD+.05,[33],door({w:1.3,h:2.5})]])]}))
    for(const q of [f.part(step,f.long),g.part(0,f.long-step)])loose(LIME,PLAIN,()=>{ledge(q,0,q.long,10.3,.5,.3)});loose('#8f8476',RUBBLE,()=>block(f,0,f.long,-2.4,.6,.15))
    hip(f.at(0),f.at(step),d,8.8,12,0,0,SHEET,PLAIN);hip(f.at(step),f.at(f.long),d,10.8,15.6,4.5,2);for(const u of [17,28,40])stack(f.at(u,-d/2),f.turn,14.8,17.2);for(const u of [22,34])hut(f,u,12,{ink:'#8a7468',w:1.2,h:1,deep:1.4})
  })
  const N=face([32.5,-45.5],[-.7,-66.2]),G=face([-.7,-66.2],[-33.2,-30]),P=32.4
  const redWall=(f,deep,u,rest)=>{const box=o=>[f.at(-o,o),f.at(f.long+o,o),f.at(f.long+o,-deep),f.at(-o,-deep)];k.using({ink:'#9f8c80',kind:RUBBLE},()=>k.solid(box(.18),-3.4,5.1,{under:false,openings:rows(f.part(0,f.long,.18),u)}));brick(PAINT,()=>k.solid(box(0),5.1,9.3,{under:false,openings:rows(f,rest)}));loose(LIME,PLAIN,()=>ledge(f,0,f.long,8.95,.3,.3))}
  story(['Gate wing','Torflügel'],['A red wing over walls of field stones closes the outer court. The gate tower carries a bay on corbels and a gable of carved stone.','Ein roter Flügel über Mauern aus Feldsteinen schließt den äußeren Hof. Der Torturm trägt einen Erker auf Konsolen und einen Giebel aus behauenem Stein.'],()=>{
    const u=[5.2,9.9,16.6,21.6,26.5,37.8,42.2,45.8],nu=[4,9.5,15,20.5,26,31.5,36]
    redWall(G,13.9,[[3.1,[16.6,23],{...square,w:.8,h:1.1}]],[[5.7,u,square],[8.1,[3.2,7.6,13.3,19,24.2,40],{...hole,back:'pane'}]]);redWall(N,15.4,[[2.6,[12,26],{...square,w:.8,h:1.1}]],[[5.8,nu,square]])
    // Sides towards the court, plastered down to the ground.
    const c1=face([12.7,-40.3],[18.7,-36]),c2=face([2.7,-30.1],[12.7,-40.3]),c3=face([-6.1,-38.3],[2.7,-30.1]),c4=face([-20.8,-23],[-6.1,-38.3])
    for(const [f,l,d] of [[c2,[3,7,11],14],[c3,[3,8.6],8]])brick(PAINT,()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-d),f.at(0,-d)],-1,8.6,{under:false,openings:rows(f,[[5.9,l,low],[2.2,l,{...low,h:2}]])}))
    const plain=(f,l)=>{for(const u of l){loose(WHITE,PLAIN,()=>n.sheet(f,[[u-.7,2.4],[u+.7,2.4],[u+.7,4.4],[u-.7,4.4]],.06));loose('#2c3338',PLAIN,()=>{for(const [a,b] of [[-.56,-.05],[.05,.56]])for(const y of [2.55,3.5])n.sheet(f,[[u+a,y],[u+b,y],[u+b,y+.8],[u+a,y+.8]],.09)})}};brick(PAINT,()=>{block(c4,0,c4.long,YARD-.5,9.2,.02);block(c1,0,c1.long,YARD-.5,9.2,.1)});plain(c4,[2.5,6,18.5]);plain(c1,[2,5.2])
    for(const h of [12.2])loose('#2a2622',PLAIN,()=>n.sheet(c4,[[h-1.9,YARD],[h+1.9,YARD],[h+1.9,4.6],...Array.from({length:9},(_,i)=>[h+Math.cos(i/8*Math.PI)*1.9,4.6+Math.sin(i/8*Math.PI)*1.9]),[h-1.9,4.6]],.05)),loose('#b18a72',PLAIN,()=>arch(c4,h,YARD,4.6,1.9,.4,.12,11))
    hip(G.at(0),G.at(G.long),13.9,9.3,16.2,6.5,6.5);hip(N.at(0),N.at(N.long),15.4,9.3,16.2,7,0);hip([-6.1,-38.3],[2.7,-30.1],14.3,8.6,14.2,0,5.5)
    for(const v of [5.5,11,18.6,42])hut(G,v,10.7,{ink:'#4a3b35',w:1,h:.9,deep:1.6,glass:'#4a3b35'});for(const v of [8,18,28])hut(N,v,10.7,{ink:'#4a3b35',w:1,h:.9,deep:1.6,glass:'#4a3b35'});for(const v of [6,20,40.5]){const p=G.at(v,-6.9);stack(p,G.turn,15.4,18,'#e4dccb');loose('#33383a',PLAIN,()=>k.cone(...p,.85,.05,18,19.4,4))}
    // The gate tower.
    const t=G.part(P-3.1,P+3.1,.75),w=t.long;brick('#b08064',()=>k.solid([t.at(0),t.at(w),t.at(w,-5),t.at(0,-5)],-1,12.9,{under:false,openings:rows(t,[[1.25,[w/2],{...none,w:3.9,h:5.5,kind:'round',back:'dark',deep:3.4}]])}));loose('#c7a48c',PLAIN,()=>arch(t,w/2,1.25,4.8,1.95,.5,.1,13));for(const s of [-1,1])disc(G,P+s*3.95,7,.62)
    loose('#5d3c2c',WOOD,()=>{for(const s of [-1,1])block(t,w/2+s*1.55-.4,w/2+s*1.55+.4,1.2,5.6,-1.6,-1.9)})
    const e=t.part(1.2,w-1.2,.95);brick('#b08064',()=>{for(let i=0;i<5;i++){const q=.1+i*(e.long-.5)/4;block(e,q,q+.3,7.5,8.3,0,-1,-.75)}k.solid([e.at(0),e.at(e.long),e.at(e.long,-1.2),e.at(0,-1.2)],8.3,11.5,{under:true,openings:rows(e,[[9.8,[1.2,e.long-1.2],{...none,w:.35,h:1.1,back:'dark'}]])})});loose(LIME,PLAIN,()=>block(e,-.05,e.long+.05,9.2,9.35,.06));loose(COPPER,PLAIN,()=>{k.polygon([n.at(e,-.3,11.4,.35),n.at(e,e.long+.3,11.4,.35),n.at(e,e.long-.1,12.4,-.95),n.at(e,.1,12.4,-.95)]);for(const [a,b] of [[-.3,.1],[e.long+.3,e.long-.1]])k.beam(n.at(e,a,11.42,.35),n.at(e,b,12.4,-.95),.12)})
    const q=v=>12.9+v*5.2,a=w/2;loose(SAND,PLAIN,()=>block(t,-.35,w+.35,12.7,13.05,.3));scrolled(t,a,[[a*1.04,q(0)],[a*1.02,q(.12)],[a*.86,q(.2)],[a*.72,q(.34)],[a*.64,q(.5)],[a*.62,q(.62)],[a*.4,q(.72)],[a*.36,q(.84)],[a*.2,q(.94)]],{thick:.6,ink:SAND,curls:[[a*.86,q(.14),.36],[a*.52,q(.66),.26]],spikes:[[a*.98,q(.12),.7],[0,q(1),.8]],belts:[[q(0),a],[q(.62),a*.66]],cap:.18,tip:.6,over:.1})
    // Shields and helmets carved in relief.
    loose('#93897a',PLAIN,()=>{for(const s of [-.85,.85]){n.sheet(t,[[a+s-.55,q(.42)],[a+s-.5,q(.2)],[a+s,q(.08)],[a+s+.5,q(.2)],[a+s+.55,q(.42)]],.14);n.sheet(t,Array.from({length:8},(_,i)=>[a+s+Math.cos(i*.785)*.32,q(.5)+Math.sin(i*.785)*.32]),.12)}arch(t,a,q(.72),q(.72),.42,.12,.1,7)})
    k.using({ink:TILE,kind:TILES},()=>k.roof(n.inwards(t,w/2,-4.4),8,w,12.9,3.7,{over:.05,gable:{ink:'#b08064',kind:PLASTER}}));const m0=t.at(w/2,-1.2);banner(...m0,17,{h:8,wide:3,high:1.7,ink:'#2f5f9e',mark:'cross',markInk:'#e6c44a',turn:60})
  })
  story(['South-west wing','Südwestflügel'],['The long low wing towards the garden has dormers in its tiled roof and a scrolled gable over the court.','Der lange niedrige Flügel zum Garten hat Gauben im Ziegeldach und einen geschwungenen Giebel über dem Hof.'],()=>{
    const f=face([-33.2,-30],[7.4,19.8]),L=f.long,a=26,wide=15.3,slim=5.6,g=face([15.4,6.8],[-1.6,-15.5]),e=face([-1.6,-15.5],[-9.1,-9.8]),h=face(f.at(a,-slim),f.at(10,-slim))
    const us=[31,35.4,39.8,44.2,49.4,53.6,57.8,61.6];k.using({ink:'#a39a8c',kind:RUBBLE},()=>k.solid([f.at(0,.15),f.at(L,.15),f.at(L,-2),f.at(0,-2)],-1.4,2.7,{under:false}));loose(LIME,PLAIN,()=>block(f,8,L,2.7,3.2,.04))
    brick('#a85a50',()=>{k.solid([f.at(a),f.at(L),f.at(L,-wide),f.at(a,-wide)],-1,6.2,{under:false,openings:[...rows(f,[[3.9,us.map(u=>u),{...white,w:1.1,h:1.5,bars:[2,3,WHITE]}]])]});k.solid([f.at(8),f.at(a),f.at(a,-slim),f.at(8,-slim)],-1,6.2,{under:false,openings:rows(f,[[3.9,[11,15,19,23],{...white,w:1.2,h:1.4,bars:[2,2,WHITE]}]])})})
    brick(PAINT,()=>{block(g,0,g.long,YARD-.4,6.15,.1);block(h,0,h.long,YARD-.4,6.15,.1);block(e,0,e.long,YARD-.4,6.25,.1)});const plain=(q,l,y=2.5,H=2.2,w=.65)=>{for(const u of l){loose(WHITE,PLAIN,()=>n.sheet(q,[[u-w,y],[u+w,y],[u+w,y+H],[u-w,y+H]],.15));loose('#2c3338',PLAIN,()=>{for(const [s,t] of [[-w+.13,-.05],[.05,w-.13]])for(const b of [.13,H/2+.04])n.sheet(q,[[u+s,y+b],[u+t,y+b],[u+t,y+b+H/2-.17],[u+s,y+b+H/2-.17]],.18)})}}
    plain(g,[4.6,8.6,12.6,16.6,20.6,25]);plain(e,[1.8,6]);plain(e,[1.9,5.6],7,2.2);plain(h,[3,7,11,14.6]);loose(LIME,PLAIN,()=>{ledge(g,0,g.long,5.9,.3,.35);ledge(h,0,h.long,5.9,.3,.35)});loose('#3c2b24',WOOD,()=>n.sheet(g,[[22.2,YARD],[23.3,YARD],[23.3,3.9],[22.2,3.9]],.14))
    hip(f.at(a),f.at(L),wide,6.2,13,0,7);hip(f.at(8),f.at(a),slim,6.2,9.2,0,0)
    // Scrolled gable with a white rim, seen from the outer court.
    const y=6.2,H=8.8,c=e.long/2,w=c+.7,half_=[[w,0],[w,.06],[w*.86,.12],[w*.74,.24],[w*.7,.36],[w*.56,.4],[w*.5,.5],[w*.42,.62],[w*.34,.68],[w*.34,.76],...Array.from({length:5},(_,i)=>[Math.cos((i+1)/6*Math.PI/2)*w*.3,.8+Math.sin((i+1)/6*Math.PI/2)*.2]),[0,1]],outline=[...half_.map(([u,v])=>[-u,y+v*H]).reverse(),...half_.map(([u,v])=>[u,y+v*H])];outline.splice(half_.length-1,1)
    const area2=outline.reduce((s,p,i)=>{const q=outline[(i+1)%outline.length];return s+p[0]*q[1]-q[0]*p[1]},0),ccw=area2>0?outline:[...outline].reverse();brick(PAINT,()=>k.plate(e.frame(c,-.2),ccw,[],.5));loose(WHITE,PLAIN,()=>{for(const s of [-1,1])for(let i=1;i<half_.length-1;i++){const [p,q]=[half_[i],half_[i+1]];k.beam(n.at(e,c+s*p[0],y+p[1]*H,-.15),n.at(e,c+s*q[0],y+q[1]*H,-.15),.75,.2)}});plain(e,[c],11,1.1,.3);const [vx,vz]=e.at(c,-.2);n.vane(vx,vz,y+H,2.6)
    for(const u of [34,55])hut(f,u,6.8,{w:2.7,h:2.5,ink:PAINT,back:4,deep:.5});for(const u of [30.4,46])hut(f,u,7.4,{w:1.5,h:1.4,ink:'#33383a',back:3,deep:1.6});for(const [u,o] of [[36,-6],[43,-7.6],[52,-7.6],[29,-9.6]])stack(f.at(u,o),f.turn,11,15);stack(f.at(18,-2.8),f.turn,8.6,10.8)
    ivy(f,4200,8,L-.5,u=>2.7+.5*Math.sin(u*.9)+.4*Math.sin(u*2.3),-1.2,.2)
  })

  /* ---- Courts ---- */
  story(['Oriel and stairs','Erker und Treppe'],['A carved wooden bay on posts shelters the stairs in the corner of the inner court.','Ein geschnitzter Holzerker auf Pfosten überdacht die Treppe in der Ecke des inneren Hofs.'],()=>{
    const f=face([58.1,22.9],[53.7,27.2]).part(0,6.1,0),Y=YARD,w=f.long,r=[f.at(1),f.at(w-1),f.at(w-.2,-3.6),f.at(.2,-3.6)],g=f.part(1,w-1),ink=TIMBER
    loose(ink,WOOD,()=>{for(const u of [.15,g.long-.15])for(const o of [-.15,-3]){const [x,z]=g.at(u,o);k.cone(x,z,.17,.17,Y,Y+6.6,8)}k.solid(r,Y+3,Y+3.3);k.solid(grow(r,.15),Y+6.4,Y+7);k.solid(r,Y+7,Y+8.2,{under:true});k.solid(grow(r,.14),Y+8.2,Y+8.4)})
    const faces=r.slice(0,4).map((p,i)=>face(p,r[(i+1)%4]));brick('#a47443',()=>k.solid(r,Y+8.4,Y+11.2,{under:false,openings:faces.slice(0,1).concat(faces[1],faces[3]).flatMap(q=>rows(q,[[8.6+Y,[q.long*.27,q.long*.73],{...none,w:q.long*.36,h:2.2,frame:[TIMBER,.12],bars:[2,3,TIMBER]}]]))}))
    loose(TIMBER,WOOD,()=>{for(const q of [faces[0],faces[1],faces[3]]){for(let i=0;i<=4;i++){const u=q.long*i/4;block(q,Math.max(0,u-.08),Math.min(q.long,u+.08),Y+7.05,Y+8.15,.08)}arch(q,q.long/2,Y+4.6,Y+5.2,q.long*.34,.2,.08,8);ledge(q,0,q.long,Y+11,.3,.35)}})
    hood(r,[[-.5,Y+11.3],[.3,Y+11.9],[1,Y+13.3],[1.15,Y+14.4]],{ink:DARK,cap:true,seams:.8});const c=mid(mid(r[0],r[2]),mid(r[1],r[3]));n.turned(...c,[[1,Y+14.3],[.5,Y+15.4],[.12,Y+17.2]],{n:8,ink:DARK});n.vane(...c,Y+17,1.6)
    // The flight of steps along the south side, with a railing.
    const s=face([54.6,25.8],[48.2,25.4]);loose('#8d8478',PLAIN,()=>{for(let i=0;i<14;i++)block(s,.2,5.7-i*.38,Y+i*.214,Y+(i+1)*.214,.9,-.8)});loose(TIMBER,WOOD,()=>{for(const o of [.9,-.75]){k.beam(n.at(s,.4,Y+3.9,o),n.at(s,5.7,Y+1.1,o),.13);for(let i=0;i<14;i++){const u=.4+i*.41,y=Y+3-i*.21;k.beam(n.at(s,u,y-.15,o),n.at(s,u,y+.85,o),.08)}k.beam(n.at(s,5.8,Y,o),n.at(s,5.8,Y+1.4,o),.22)}})
  })
  story(['Well','Brunnen'],['A well with carved stone sides and a cage of wrought iron stands in the inner court.','Im inneren Hof steht ein Brunnen mit behauenen Steinwangen und einem schmiedeeisernen Gehäuse.'],()=>{
    const [x,z]=[50.2,17.6],Y=YARD,six=(R,q=0)=>Array.from({length:6},(_,i)=>{const a=(60*i+q)/57.2958;return [x+R*Math.sin(a),z-R*Math.cos(a)]}),p=six(1.4);loose('#a08c68',PLAIN,()=>{k.solid(six(1.95),Y,Y+.15);k.solid(six(1.45),Y+.15,Y+.4);k.solid(p,Y+.4,Y+1.15);k.solid(six(1.55),Y+1.15,Y+1.35)});loose('#8a7755',PLAIN,()=>{p.forEach((q,i)=>{const f=face(q,p[(i+5)%6]),g=face(p[(i+1)%6],q);for(const h of [g])n.sheet(h.at?h:f,[[.3,Y+.55],[h.long-.3,Y+.55],[h.long-.3,Y+1.02],[.3,Y+1.02]],.04)})});loose('#1f2224',PLAIN,()=>k.solid(six(1.1),Y+1.35,Y+1.38))
    loose('#26282a',IRON,()=>{const q=six(1.35),R=(r,y,b)=>{const l=six(r);l.forEach((a,i)=>k.beam(V(a,y),V(l[(i+1)%6],y),b))};for(const a of q)k.beam(V(a,Y+1.3),V(a,Y+4),.07);R(1.35,Y+3.2,.05);R(1.35,Y+4,.07);R(1.8,Y+4.5,.05);for(const [a,b] of q.map((v,i)=>[v,six(1.8)[i]])){k.beam(V(a,Y+4),V(b,Y+4.5),.05);k.beam(V(b,Y+4.5),V(mid(b,[x,z],.55),Y+5.6),.06);k.beam(V(mid(b,[x,z],.55),Y+5.6),[x,Y+6.4,z],.06);k.beam(V(a,Y+4),[x,Y+4.6,z],.04)}k.cone(x,z,.06,.03,Y+4.5,Y+7.6,6);k.cone(x,z,.2,.2,Y+6.5,Y+6.8,8)})
  })
  story(['Bronze guns','Bronzegeschütze'],['Two old bronze guns on carriages stand below the clock tower.','Zwei alte Bronzegeschütze auf Lafetten stehen unter dem Uhrturm.'],()=>{for(const [x,z] of [[10,-5.6],[7,-9.4]])n.gun(x,z,318,YARD,{wood:'#4c3a2e',barrel:'#5c7567'})})
  const strip=(pts,w,ink='#b1a896',lift=.08)=>loose(ink,PAVING,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.round(f.long/3));for(let j=0;j<c;j++){const g=(u,q)=>{const [x,z]=f.at(u,q);return [x,ground(x,z)+lift,z]},a=f.long*j/c,b=f.long*(j+1)/c;k.quad(g(a,w/2),g(b,w/2),g(b,-w/2),g(a,-w/2))}}})
  strip([[-13,-32],[2,-20],[20,-9],[31,-3.5]],7,undefined,.1);strip([[4,-18],[11,-6]],9,undefined,.12)
  for(const [x,z] of [[-2,-26],[7,-20],[15,-15.5],[23,-11]]){loose('#6d5138',WOOD,()=>k.cone(x,z,.4,.5,YARD,YARD+.7,12));k.using({ink:'#c07a3a',kind:LEAVES,loose:true},()=>k.cone(x,z,.6,.2,YARD+.65,YARD+1.25,9))}
  /* ---- Bridge, terrace, island ---- */
  story(['Bridge and drawbridge','Brücke und Zugbrücke'],['A timber bridge with red railings crosses the moat, and a red frame of a drawbridge stands before the gate.','Eine Holzbrücke mit roten Geländern überquert den Wassergraben, und vor dem Tor steht das rote Gerüst einer Zugbrücke.'],()=>{
    const f=face([-31,-49],[-53,-69]),d=.5;loose('#8b7a63',WOOD,()=>k.solid([f.at(2,2),f.at(f.long,2),f.at(f.long,-2),f.at(2,-2)],d-.35,d));loose('#5a4335',WOOD,()=>{for(let u=4;u<f.long;u+=4)for(const o of [-1.7,1.7])k.beam(n.at(f,u,SEA-1.4,o),n.at(f,u,d-.2,o),.26)})
    loose('#a3402f',WOOD,()=>{for(const o of [-2.1,2.1]){for(let u=2;u<=f.long;u+=2.7){k.beam(n.at(f,u,d-.2,o),n.at(f,u,d+1.2,o),.18);if(u+2.7<=f.long)for(const h of [.5,1.1])k.beam(n.at(f,u,d+h,o),n.at(f,u+2.7,d+h,o),.13)}}for(const o of [-1.9,1.9]){k.beam(n.at(f,1.5,0,o),n.at(f,1.5,6,o),.36);k.beam(n.at(f,-2.2,6.4,o),n.at(f,6,5.9,o),.3)}k.beam(n.at(f,1.5,6,-2.1),n.at(f,1.5,6,2.1),.34);k.beam(n.at(f,5.8,5.9,-1.9),n.at(f,5.8,5.9,1.9),.24)});loose('#33383a',IRON,()=>{for(const o of [-1.9,1.9])k.beam(n.at(f,5.8,5.9,o),n.at(f,5.8,d+1.1,o),.05)})
  })
  k.using({ink:'#8f887e',kind:RUBBLE},()=>k.solid([G.at(P+4.4,3),G.at(G.long+13,5),G.at(G.long+13,-7),G.at(G.long,-7),G.at(G.long,0),G.at(P+4.4,0)],-2.4,3.9,{under:false}))
  // A rune stone on the meadow before the gate.
  story(['Rune stone','Runenstein'],['A rune stone stands beside the way to the castle.','Ein Runenstein steht am Weg zum Schloss.'],()=>{const x=-19,z=-61,y=ground(x,z);loose('#8d8a84',PLAIN,()=>k.solid([[x-.45,z+.35],[x-.4,z-.35],[x+.4,z-.35],[x+.45,z+.3]],y-.3,y+2.3));loose('#8d3b30',PLAIN,()=>{const f=face([x-.4,z-.36],[x-.44,z+.36]);k.beam(n.at(f,.15,y+.4,.05),n.at(f,.2,y+1.9,.05),.05);k.beam(n.at(f,.2,y+1.9,.05),n.at(f,.55,y+1.9,.05),.05);k.beam(n.at(f,.55,y+1.9,.05),n.at(f,.58,y+.4,.05),.05)})})
  n.shore([...isle,isle[0]],SEA-.9,SEA+.55,{ink:'#8d877e',out:-1,wide:1.6,every:2.4})
  strip([[-52,-68],[-70,-84]],4);strip([[-27,-46],[-33,-51]],4.4,undefined,.12);strip([[-40,-30],[-52,-8],[-38,18],[-12,34],[16,46],[40,70],[64,78],[84,58],[88,30],[84,8],[72,-14],[48,-40],[36,-56]],2.4)
  const f=face([-83.5,4.4],[-72.3,22.1]);n.house(f.at(0),f.at(f.long),9,-1.2,2.6,6.2,{ink:'#a5402f',roof:TILE,kind:PLAIN,front:[[.2,[4,10,17],{...low,h:1.2,w:1}]],back:[[.2,[4,10,17],{...low,h:1.2,w:1}]]})
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<26;i++){const [x,z]=i<9?[46+k.roll()*10,13+k.roll()*11]:i<18?[2+k.roll()*24,-26+k.roll()*18]:[40+k.roll()*46,66+k.roll()*14];if(Math.hypot(x-50,z-17.6)>2.4)person(x,z,k.roll()*360,{coat:coats[i%5],y:i<18?YARD+.02:undefined})}
  for(const [x,z,h] of [[-52,10,16],[-44,34,17],[-28,48,15],[-10,60,16],[8,76,17],[-34,74,15],[-70,-6,14],[-62,18,15],[92,72,14],[96,14,12],[88,-4,14],[70,-26,15],[52,-44,13],[34,-60,12],[-4,-76,14],[60,108,15],[36,104,16],[12,102,14],[-8,92,13]])tree(x,z,{h})
  const pier=face([104,40],[126,44]);loose('#8b7a63',WOOD,()=>{k.solid([pier.at(0,1.3),pier.at(pier.long,1.3),pier.at(pier.long,-1.3),pier.at(0,-1.3)],SEA+.75,SEA+1);for(let u=2;u<pier.long;u+=5)for(const o of [-1,1]){const [x,z]=pier.at(u,o);k.cone(x,z,.16,.16,SEA-1.5,SEA+1.7,6)}});for(const [x,z,t] of [[128,38,80],[150,-30,30],[-120,70,140]])boat(x,z,SEA,t,{long:8,sail:x>140?'#f1ede2':undefined})
  story(['Mariefred','Mariefred'],['The small town lies across the bay from the castle.','Die kleine Stadt liegt dem Schloss auf der anderen Seite der Bucht gegenüber.'],()=>
    drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>within(grow(isle,6),x,z)||ground(x,z)<SEA+.4||Math.hypot(x+45,z+62)<14,tree}))
}

export const castle={
  id:'gripsholm',name:['Gripsholm Castle','Schloss Gripsholm'],place:['Sweden','Schweden'],spot:[17.219,59.256],zero:3.2,dem:'gripsholm',usual:2025,seed:53,reach:190,sea:{y:SEA,ink:'#45606c'},
  soil:{uGrass:'#6f8b42',uDry:'#8a9150',uSoil:'#857b60',uRock:'#7b8a4c',uTree:'#465d2d'},sun:[228,38],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The brick castle of Gustav Vasa on its island in Lake Mälaren.','Das Backsteinschloss Gustav Wasas auf seiner Insel im Mälaren.']]],
  home:[[28,12,2],40,17,175],cover:[[30,14,2],36,15,150],mini:{view:[[26,10,0],36,26,190],foot:-1},
  sights:[
    [['Outer court and Griptornet','Äußerer Hof und Griptornet'],[24,17,-2],318,9,58],[['South side','Südseite'],[50,15,46],195,7,80],[['Red tower and east side','Roter Turm und Ostseite'],[70,14,28],92,7,80],[['Inner court','Innerer Hof'],[53.6,8.5,22],318,2,14.5],
    [['Gate wing and bridge','Torflügel und Brücke'],[-18,6,-46],312,10,64],[['Garden side','Gartenseite'],[2,8,2],232,9,80],[['Castle and town','Schloss und Stadt'],[0,0,-40],150,24,330]
  ],
  cuts:[],
  story:[
    ['Bo Jonsson Grip founded a castle on this island in Lake Mälaren about 1380, and remains of it are part of the outer castle. In 1526 it came to Gustav Vasa, who had the present castle built from 1537 with four round towers and lower wings between them. Karl IX enlarged it from 1592, and the wing of the Queen followed in the 1690s.','Bo Jonsson Grip gründete um 1380 auf dieser Insel im Mälaren eine Burg, deren Reste in der Vorburg stecken. 1526 kam sie an Gustav Wasa, der ab 1537 das heutige Schloss mit vier runden Türmen und niedrigeren Flügeln dazwischen bauen ließ. Karl IX. erweiterte es ab 1592, in den 1690er Jahren folgte der Flügel der Königin.'],
    ['Gripsholm was a seat of dowager queens and at times a prison, among others for Gustav IV Adolf after he was deposed in 1809. Gustav III had rooms remade and a small theatre built into one of the towers. Today the castle holds the Swedish state collection of portraits.','Gripsholm war Witwensitz der Königinnen und zeitweise Gefängnis, unter anderem für Gustav IV. Adolf nach seiner Absetzung 1809. Gustav III. ließ Räume neu gestalten und in einen der Türme ein kleines Theater einbauen. Heute beherbergt das Schloss die staatliche schwedische Porträtsammlung.']
  ],
  themes:[],
  sources:[['lex.dk: Gripsholm','https://lex.dk/Gripsholm'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Walls, towers, both courts and the shore follow the outlines in OpenStreetMap. Heights were worked out from photographs from the east and the south, and windows, gables and domes drawn after photographs. Expected error of the heights: one to two metres. The north and west fronts of the inner court and the rear sides of the gate wing are filled in after the rest. The houses of the town stand on their real outlines, their heights are mostly estimated, and their windows and colours are only a likeness.','Mauern, Türme, beide Höfe und das Ufer folgen den Umrissen in OpenStreetMap. Die Höhen sind aus Fotografien von Osten und Süden errechnet, Fenster, Giebel und Hauben nach Fotografien gezeichnet. Erwarteter Fehler der Höhen: ein bis zwei Meter. Die Nord- und Westfront des inneren Hofs und die Rückseiten des Torflügels sind nach dem Übrigen ergänzt. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind meist geschätzt, ihre Fenster und Farben nur sinngemäß.'],
  land,build
}
