import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {ASHLAR,BRICK,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WATER,WOOD} from './kit.js'

// Two palaces in a park. New Palace: axes around the Temple of the Sun, p east, q south; its wings are parts of circles around [0, HUB].
// The Old Palace keeps the walls and roofs of the official survey and gets its real windows, portals and rocks by hand after photographs.
const RED='#7b594e',BLUE='#535f80',PALE='#b9b3a6',GREY='#8b8982',CORNICE='#696861',DEEP='#6d3f40',GOLD='#d3a237',WHITE='#eceae2',LAWN='#5a7639',HEDGE='#48612f',ROCK='#8f8675',SAND='#c9b38c',CARVED='#bda28a',STONES='#b39f7d',SLATES='#66625f'
const axes=(X,Z,S)=>{const A=Math.sqrt(1-S*S),at=(p,q)=>[X+p*A+q*S,Z-p*S+q*A],G=(a,b)=>F(at(...a),at(...b));return {at,G,M:(s,a,b)=>s>0?G(a,b):G([-b[0],b[1]],[-a[0],a[1]]),back:(x,z)=>[(x-X)*A-(z-Z)*S,(x-X)*S+(z-Z)*A],turn:-Math.asin(S)*57.3}}
const NEW=axes(-97.1,88.5,.036),OLD=axes(.1,0,.045),HUB=-28.15,FROM=17.3,POND=-58.2
const P=(a,r)=>[Math.sin(a/57.2958)*r,HUB+Math.cos(a/57.2958)*r]

/** Blocks that stick out of a wall in all directions. free: [[u, y, half width, height]] of windows. */
function rough(k,f,u0,u1,y0,y1,free=[],{step=.95,ink=STONES}={}){
  k.using({ink,kind:PLAIN,loose:true},()=>{for(let y=y0,i=0;y<y1-.3;y+=step*.62,i++)for(let u=u0+(i%2)*step*.5,j=0;u<u1-.3;u+=step,j++){
    const a=(i*7+j*13)%11/11,b=(i*5+j*3)%7/7,w=step*(.45+a*.4),h=step*(.3+b*.25),c=Math.min(u1-w,u);if(free.some(([p,q,r,t])=>c+w>p-r&&c<p+r&&y+h>q-.15&&y<q+t+.15))continue
    const o=.1+a*.2,e=.05+b*.22,g=[spot(f,c,o,y+b*.1),spot(f,c+w,e,y),spot(f,c+w*.95,o,y+h),spot(f,c+.05,e,y+h*.85)],l=[[c,y],[c+w,y],[c+w,y+h],[c,y+h]].map(([m,n])=>spot(f,m,-.05,n))
    k.using({tone:.82+b*.3},()=>{k.quad(...g);for(let n=0;n<4;n++){const m=(n+1)%4;k.quad(l[n],l[m],g[m],g[n])}})
  }})
}
/** A pile of rock: rings of uneven stones that lean inwards. */
function pile(k,x,z,rx,rz,y0,h,{turn=0,seed=1,ink=ROCK,top=.45}={}){
  const n=10,m=Math.max(2,Math.round(h/.75)),t=turn/57.3,ring=i=>Array.from({length:n},(_,j)=>{const a=j/n*6.2832,e=(((j*7+i*11+seed*5)%9)/9-.5)*.42+1-(1-top)*i/m,u=Math.cos(a)*rx*e,v=Math.sin(a)*rz*e;return [x+u*Math.cos(t)-v*Math.sin(t),y0+h*i/m+((j*5+i)%4)*.07,z+u*Math.sin(t)+v*Math.cos(t)]})
  k.using({ink,kind:RUBBLE,loose:true},()=>{let a=ring(0);for(let i=1;i<=m;i++){const b=ring(i);for(let j=0;j<n;j++){const q=(j+1)%n;k.using({tone:.8+((j*3+i*5)%6)*.07},()=>k.quad(a[q],a[j],b[j],b[q]))}a=b}k.polygon([...a].reverse())})
}
const old={middle:F([7.7,-20.6],[-7.6,-20]),court:F([-8,-9.7],[8.6,-10.4]),linkW:F([-7.5,-19],[-13.5,-18.8]),linkE:F([13.6,-20],[7.7,-19.7]),westN:F([-13.5,-19.4],[-25.8,-18.9]),eastN:F([25.8,-21.2],[13.6,-20.6]),westW:F([-25.8,-18.9],[-25.5,-6.6]),eastE:F([26.4,-8.8],[25.8,-21.2]),
  outW:F([-14.1,-7],[-12.9,17.5]),outE:F([16.1,16.3],[15.5,-8.1]),inW:F([-6.7,19.3],[-8,-9.7]),inE:F([8.6,-10.4],[9.9,18.6]),hall:F([9.9,18.6],[-6.7,19.3]),south1:F([-8.9,33.8],[-2.3,33.6]),south2:F([6.7,33.5],[13.5,32.5]),bevelE:F([13.5,32.5],[16.8,28.3]),bevelW:F([-12.5,30.8],[-8.9,33.8]),sideW:F([-12.4,20.3],[-12.5,30.8]),sideE:F([16.4,24.5],[16.2,19.3]),recess:F([-2.4,28.4],[6.6,28.1])}
const HERMS=[.6,3.3,6.1,8.8,11.6],LIGHTS=[1.95,4.7,7.45,10.2],NARROW=[2,4.9,7.8,10.7,13.6,16.5,19.4,22.3],ROWS=[3.5,7,10.5,17.5,21,24.5]
const TOWER=[[82.1,-19.5],[82.9,-7.4],[95,-8.2],[94.2,-20.3]]

function openings(k){
  const m=carpenter(k,{stone:CARVED,trim:CARVED,bar:WHITE,dark:'#4a4238'}),{loose,block,arch,pane}=m,list=[],put=(...o)=>o.forEach(q=>list.push(...q)),bow=(f,u,r,y,rise,w=.34)=>{const g=[-1,-.55,0,.55,1].map(c=>[u+c*r,y+rise*(1-c*c)]);g.slice(1).forEach(([c,d],i)=>k.beam(spot(f,g[i][0],.18,g[i][1]),spot(f,c,.18,d),w+.1,.2))}
  const sash=(f,u,y,w,h,o)=>pane(f,u,y,w,h,{bars:[4,h>2.2?6:4],ink:CARVED,frame:.2,...o}),shut=(f,u,y,w,h)=>loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){const c=u+s*w/4;block(f,c-w/4+.02,c+w/4-.02,y,y+h,.07,0);for(let i=1;i<9;i++)block(f,c-w/4+.09,c+w/4-.09,y+h*i/9-.02,y+h*i/9+.02,.1,.05)}})
  // Middle, on both sides: a portal with columns, a broken gable with the arms, and two windows left and right under curved brows.
  for(const [f,us,c] of [[old.middle,[2.25,4.65,10.65,13.05],7.65],[old.court,[2.6,5.05,11.55,14],8.3]]){
    for(const u of us){put(sash(f,u,1.25,1.3,2.9));loose(CARVED,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.92-.13,u+s*.92+.13,1.1,4.5,.1);block(f,u-1.05,u+1.05,4.5,4.72,.16);bow(f,u,1.1,4.95,.36);for(const s of [-1,1])block(f,u+s*1.22-.16,u+s*1.22+.16,4.86,5.08,.3);block(f,u-.14,u+.14,4.7,5.45,.32);block(f,u-.5,u+.5,4.55,4.8,.2);block(f,u-1.05,u+1.05,1,1.2,.2)})}
    put([[f.at(c),.45,'round',1.75,3.7,.55,'pane']]);loose(WHITE,PLAIN,()=>{block(f,c-.86,c+.86,3.05,3.17,-.4,-.52);block(f,c-.07,c+.07,.5,4.05,-.38,-.52);for(const s of [-1,1]){block(f,c+s*.47-.4,c+s*.47+.4,.46,1.35,-.42,-.52);block(f,c+s*.81-.06,c+s*.81+.06,.46,3.1,-.42,-.52);block(f,c+s*.45-.02,c+s*.45+.02,1.3,3.1,-.46,-.52);for(let i=1;i<4;i++)block(f,c+s*.45-.38,c+s*.45+.38,1.3+i*.45,1.34+i*.45,-.46,-.52)}})
    loose(CARVED,PLAIN,()=>{
      arch(f,c,.45,3.28,.92,.2,.14,12);block(f,c-2.5,c+2.5,.05,.42,1.5,0)
      for(const s of [-1,1]){const [x,z]=f.at(c+s*1.52,.48);k.column(x,z,.2,.75,3.75,{n:10});k.cone(x,z,.3,.24,.42,.75,8);k.cone(x,z,.2,.36,3.75,4.2,8);block(f,c+s*1.52-.24,c+s*1.52+.24,.42,4.2,.12);block(f,c+s*1.52-.42,c+s*1.52+.42,4.2,4.85,.85);block(f,c+s*1.52-.6,c+s*1.52+.6,4.85,5.05,1.05)
        for(let i=0;i<4;i++){const g=t=>spot(f,c+s*(2.15-1.2*t),.5,5.1+.85*Math.sin(t*1.5));k.beam(g(i/4),g(i/4+.25),.95,.22)}const [a,b]=f.at(c+s*1.6,.5);m.figure(a,5.65,b,1.35,{ink:'#8f8069',turn:f.turn+s*35,n:6})}
      block(f,c-1.1,c+1.1,4.3,4.85,.25);block(f,c-.62,c+.62,5.05,6.4,.32);for(const s of [-1,1])for(const [d,y,r] of [[.75,5.3,.3],[.85,5.8,.26],[.75,6.25,.28],[.5,6.65,.26]]){const [x,z]=f.at(c+s*d,.3);k.cone(x,z,r,r*.6,y-r,y+r,6)}const [x,z]=f.at(c,.32);k.cone(x,z,.42,.2,6.4,6.8,7);for(const s of [-1,1])k.beam(spot(f,c,.32,6.75),spot(f,c+s*.75,.32,7.15),.16,.3);k.cone(x,z,.16,.05,6.8,7.25,6)
    })
    loose(CARVED,PLAIN,()=>block(f,0,f.long,7.45,7.75,.18));loose(CARVED,ASHLAR,()=>{block(f,0,c-2.5,-.5,.75,.1,0);block(f,c+2.5,f.long,-.5,.75,.1,0)})
  }
  for(const f of [old.linkW,old.linkE])for(const u of [1.45,4.1])put(sash(f,u,1.25,1.25,2.55,{frame:.26}))
  // Corner rooms between rough herms.
  for(const [f,closed] of [[old.westN],[old.eastN],[old.westW,1],[old.eastE,1]]){
    for(const u of LIGHTS)if(closed)shut(f,u,1.25,1.15,2.55);else put(sash(f,u,1.25,1.15,2.55,{frame:.16}))
    loose(CARVED,PLAIN,()=>{for(const u of LIGHTS){block(f,u-.16,u+.16,3.95,4.5,.16);if(closed)for(const s of [-1,1])block(f,u+s*.72-.1,u+s*.72+.1,1.1,4,.07)}});for(const u of HERMS)rough(k,f,u-.5,u+.5,.3,4.95,[],{step:.62,ink:'#a3927a'})
  }
  // The wings of the cells: low, rocks between narrow windows.
  for(const f of [old.outW,old.outE]){for(const u of NARROW)put(sash(f,u,1.2,.95,1.75,{frame:.12,bars:[2,4]}));rough(k,f,.4,f.long-.3,-.2,4.3,NARROW.map(u=>[u,1.2,.62,1.75]))}
  for(const f of [old.inW,old.inE]){for(const u of ROWS)put(sash(f,u,1.2,1.05,1.75,{frame:.14,bars:[2,4]}));rough(k,f,.4,f.long-.3,-.2,4.3,ROWS.map(u=>[u,1.2,.7,1.75]),{step:1.2})}
  // Around the grotto: round-headed windows in walls of rough blocks.
  for(const [f,us] of [[old.hall,[2.3,5,11.6,14.4]],[old.south1,[3.3]],[old.south2,[3.4]],[old.bevelE,[2.65]],[old.bevelW,[2.35]],[old.sideW,[1.8,5.1,8.4]],[old.sideE,[1.3,3.9]],[old.recess,[1.9,7.1]]]){
    for(const u of us)put(pane(f,u,3.1,1.1,2,{kind:'round',bars:[3,4],frame:0}));rough(k,f,.1,f.long-.1,-.3,6.5,us.map(u=>[u,3.1,.68,2]),{step:1.05})
  }
  // Water tower: three small windows to each side, one above.
  TOWER.forEach((a,i)=>{const f=F(a,TOWER[(i+1)%4]);for(const [u,y] of [[2.4,3.3],[6,3.3],[9.6,3.3],[6,6.2],[2.4,.4],...i%2?[[9.6,.4]]:[]])put(pane(f,u,y,.8,1.15,{ink:'#c2ad87',frame:.2,bars:[2,3]}));loose('#c2ad87',PLAIN,()=>block(f,-.1,f.long+.1,8.75,9.05,.2))
    const s=(13.4-9.2)/1.9,g=f.part(5.2,6.8,-.55);loose('#5a5550',PLAIN,()=>{block(g,0,1.6,10.3,12.1,.0,-1.2);block(g,-.25,1.85,12.1,12.3,.25,-1.4)});loose('#363e45',GLASS,()=>block(g,.4,1.2,10.6,11.8,.03,0));loose(WHITE,PLAIN,()=>{block(g,.77,.83,10.6,11.8,.06,0);block(g,.4,1.2,11.2,11.26,.06,0)})})
  loose('#4a4a46',IRON,()=>{k.cone(88.5,-13.9,.06,.04,15.7,18.4,5);k.cone(88.5,-13.9,.05,.3,16.4,16.7,7);k.cone(88.5,-13.9,.3,.05,16.7,17,7);k.plate(frame(88.5,-13.9,70),[[0,17.6],[1,17.5],[1,17.9],[0,17.9]],[],.03)})
  return list
}

function more(k,ground,_,data){
  const m=carpenter(k,{stone:RED,trim:PALE,roof:SLATES,dark:'#3b3a3c',bar:WHITE}),{block,loose,arch,ledge,balustrade,figure,cupola}=m
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),wall=(f,y0,y1,list,ink,kind=PLASTER)=>k.using({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list))
  const up=(ink,kind,...w)=>k.using({ink,kind},()=>k.polygon((w[1][2]-w[0][2])*(w[2][0]-w[0][0])-(w[1][0]-w[0][0])*(w[2][2]-w[0][2])>0?w:w.reverse())),cone=([x,z],...q)=>k.cone(x,z,...q)
  const slab=(pts,y0,y1,ink,kind,o={})=>{const r=pts.map(q=>NEW.at(...q)),a=r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-u*z},0);k.using({ink,kind},()=>k.solid(a>0?r:r.reverse(),y0,y1,o))}
  /** A gilded bust on its bracket. */
  const bust=(f,u,o,y,h=1.15)=>{const [x,z]=f.at(u,o);loose(GOLD,PLAIN,()=>{k.cone(x,z,h*.13,h*.1,y,y+h*.18,7);k.cone(x,z,h*.12,h*.3,y+h*.18,y+h*.42,8);k.cone(x,z,h*.3,h*.1,y+h*.42,y+h*.6,8);k.cone(x,z,h*.09,h*.17,y+h*.58,y+h*.76,8);k.cone(x,z,h*.17,h*.08,y+h*.76,y+h,8)})}
  /** The front of glass and stones: n bays, each an open arch or a glazed door below a blue lunette, columns between them. */
  function mosaic(f,kinds,{pair,first=0}={}){
    const n=kinds.length,e=f.long/n,list=[],r=Math.min(1.05,e*.35),low=-1.05
    kinds.forEach((kind,i)=>{
      const u=(i+.5)*e;loose(PALE,PLAIN,()=>{arch(f,u,2.2,2.2,r,.24,.1,10);block(f,u-.15,u+.15,2.2+r+.1,2.2+r+.62,.24)});loose(BLUE,PLAIN,()=>arch(f,u,2.2,2.2,r+.26,.1,.05,10))
      if(kind==='open'){list.push([f.at(u),low,'round',r*2,2.2+r-low,.55,'open']);loose(BLUE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(r+.12)-.09,u+s*(r+.12)+.09,low+.3,1.85,.07)});loose(CORNICE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(r+.18)-.2,u+s*(r+.18)+.2,1.9,2.2,.16,-.5)})}
      else{list.push([f.at(u),low,'rect',1.3,2.75,.25,'pane'],[f.at(u),2.28,'round',r*1.92,r*.97,.2,'pane'])
        loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){block(f,u+s*.75-.1,u+s*.75+.1,low,1.8,.05);block(f,u+s*.61-.05,u+s*.61+.05,low,1.7,-.1,-.24);block(f,u+s*.33-.03,u+s*.33+.03,low+.8,1.7,-.12,-.24);block(f,u+s*.33-.32,u+s*.33+.32,low,low+.8,-.12,-.24)}block(f,u-.85,u+.85,1.7,1.88,.05);block(f,u-.06,u+.06,low,1.7,-.08,-.24);for(const y of [.35,.8,1.25])block(f,u-.62,u+.62,y,y+.04,-.12,-.24)})
        loose('#5f6fa3',IRON,()=>{for(let j=-2;j<3;j++)block(f,u+j*r*.32-.02,u+j*r*.32+.02,2.28,2.28+r*Math.sqrt(1-(j*.33)**2)*.93,-.08,-.18);for(const y of [2.6,2.92])block(f,u-r*.85,u+r*.85,y,y+.035,-.08,-.18)});loose(BLUE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*1.02-.06,u+s*1.02+.06,low+.3,1.9,.04)});loose(CORNICE,PLAIN,()=>block(f,u-e/2,u+e/2,1.9,2.2,.12))}
    })
    wall(f,-4.2,4.15,list,RED)
    for(let i=0;i<=n;i++)for(const s of pair?[i?-1:0,i<n?1:0].filter(Boolean):[0]){
      const u=Math.min(f.long-.28,Math.max(.28,i*e+s*.3)),[x,z]=f.at(u,.55),ink=['#6d79a0','#8fa39a','#a9a8ae'][(first+i)%3]
      k.using({ink:'#7d6a5c',kind:RUBBLE},()=>block(f,u-.42,u+.42,-4,-.55,.98,-.05));loose(ink,PLAIN,()=>{k.column(x,z,.21,-.35,1.7,{n:9});block(f,u-.25,u+.25,-.55,1.9,.1)});loose(PALE,PLAIN,()=>{k.cone(x,z,.33,.24,-.55,-.32,9);k.cone(x,z,.22,.36,1.68,1.95,8);for(let j=0;j<4;j++){const a=j*1.571+.4;k.beam([x+Math.cos(a)*.2,-.3,z+Math.sin(a)*.2],[x+Math.cos(a)*.2,1.68,z+Math.sin(a)*.2],.06,.06)}});loose(CORNICE,PLAIN,()=>{block(f,u-.42,u+.42,1.95,2.1,.98);block(f,u-.5,u+.5,2.1,2.3,1.06)})
    }
    for(let i=pair?1:0;i<=n;i++)bust(f,Math.min(f.long-.35,Math.max(.35,i*e)),.6,2.3)
    // Cornice and attic with red fields between blue ones.
    loose('#4c5a55',PLAIN,()=>block(f,0,f.long,3.95,4.15,.12));loose(CORNICE,PLAIN,()=>{ledge(f,0,f.long,4.15,.2,.35);ledge(f,0,f.long,4.35,.22,.62)});loose(BLUE,PLAIN,()=>block(f,0,f.long,4.57,4.85,.14,-.35))
    k.using({ink:RED,kind:PLASTER},()=>block(f,0,f.long,4.5,6,.08,-.45));loose(CORNICE,PLAIN,()=>{ledge(f,0,f.long,5.95,.12,.2);ledge(f,0,f.long,6.07,.16,.34)})
    for(let i=0;i<n;i++){const u=(i+.5)*e,w=e*.5-.52;loose(PALE,PLAIN,()=>block(f,u-w,u+w,5.02,5.78,.11));loose(DEEP,PLAIN,()=>block(f,u-w+.13,u+w-.13,5.15,5.65,.14))}
    for(let i=0;i<=n;i++){const u=Math.min(f.long-.24,Math.max(.24,i*e));loose(PALE,PLAIN,()=>block(f,u-.3,u+.3,4.85,5.95,.17));loose(BLUE,PLAIN,()=>block(f,u-.2,u+.2,5,5.8,.2))}
  }
  const inside=[]
  item(['New Palace','Neues Schloss'],['Two curved wings of 1749 to 1753, covered with glass slag, blue and green stones and rock crystal. The gilded busts show Roman emperors and philosophers. Bombs burned the rooms out in 1945; one wing is a café today.','Zwei geschwungene Flügel von 1749 bis 1753, mit Glasfluss, blauen und grünen Steinen und Bergkristall besetzt. Die vergoldeten Büsten zeigen römische Kaiser und Philosophen. 1945 brannten die Räume aus; in einem Flügel ist heute ein Café.'],()=>{
    for(const s of [1,-1]){
      const Q=(a,r)=>{const [p,q]=P(a,r);return [s*p,q]},W=(p,q,y)=>{const [x,z]=NEW.at(p,q);return [x,y,z]},R=(a,r,y)=>W(...Q(a,r),y),N=10,step=(90-FROM)/N
      for(let i=0;i<N;i++){
        const a=FROM+i*step,b=a+step;mosaic(NEW.M(s,P(b,25.4),P(a,25.4)),['open'],{pair:true,first:i})
        // The white passage behind the arches, with glazed doors to the rooms.
        const g=NEW.M(s,P(b,28.7),P(a,28.7)),u=g.long/2,open=[];open.push([g.at(u),-1,'rect',1.5,2.9,.2,'pane']);loose('#d7d6cf',PLAIN,()=>{for(const e of [-1,1]){block(g,u+e*.85-.1,u+e*.85+.1,-1,1.95,.06);block(g,u+e*.38-.03,u+e*.38+.03,-.2,1.9,-.08,-.19);block(g,u+e*.38-.36,u+e*.38+.36,-1,-.2,-.08,-.19)}block(g,u-.95,u+.95,1.9,2.1,.08);block(g,u-.06,u+.06,-1,1.9,-.05,-.19);for(const y of [.3,.8,1.3])block(g,u-.72,u+.72,y,y+.05,-.08,-.19);for(const e of [0,g.long])block(g,Math.max(0,e-.16),Math.min(g.long,e+.16),-1,3.5,.12)});wall(g,-1.2,4.1,open,WHITE)
        slab([Q(a,25.2),Q(b,25.2),Q(b,28.9),Q(a,28.9)],-4,-1.03,'#b1aa9b',PAVING);slab([Q(a,25.5),Q(b,25.5),Q(b,28.7),Q(a,28.7)],3.75,3.95,WHITE,PLASTER,{under:true})
        slab([Q(a,22.2),Q(b,22.2),Q(b,25.4),Q(a,25.4)],-4,-1.1,'#a39d92',PAVING);if(i&&i<N-1)slab([Q(a,21.3),Q(b,21.3),Q(b,22.2),Q(a,22.2)],-4,-.95,HEDGE,LEAVES)
        if(i)for(let j=0;j<7;j++){const [x,z]=NEW.at(...Q(a+step*(j+.5)/7,21.75));loose(['#c9507a','#e6e0d0','#d9a32c','#7a5aa0'][(i*2+j)%4],LEAVES,()=>k.cone(x,z,.3,.12,-1,-.6,5))}
        if(i%2){const [x,z]=NEW.at(...Q(a,22.9));loose('#5d4a35',WOOD,()=>k.cone(x,z,.06,.05,-1.1,.7,5));loose('#4f6a35',LEAVES,()=>{k.cone(x,z,.45,.85,.4,.95,8);k.cone(x,z,.85,.35,.95,1.7,8)});loose(WHITE,PLAIN,()=>k.box(frame(x,z,a),.7,.7,-1.1,-.4))}
      }
      // Front beside the temple, and the garden pavilion at the other end.
      const head=NEW.M(s,P(FROM,25.1),P(FROM,37.1)),pav=NEW.M(s,[41.5,-28.2],[25.3,-28.2])
      mosaic(head,s>0?['open','door','door','door']:['door','door','door','open']);mosaic(pav,s>0?['door','door','door','door','open']:['open','door','door','door','door'])
      // Brick at the back with pale strips, windows and shutters.
      const M=9,end=70,gap=(end-FROM)/M,brick=(f,us)=>{const o=[];for(const u of us){o.push([f.at(u),-.05,'rect',.95,1.6,.2,'pane']);loose(SAND,PLAIN,()=>{for(const e of [-1,1])block(f,u+e*.62-.14,u+e*.62+.14,-.05,1.55,.07);block(f,u-.76,u+.76,1.55,1.85,.1);block(f,u-.8,u+.8,-.25,-.05,.14)});loose(WHITE,PLAIN,()=>{block(f,u-.03,u+.03,-.05,1.55,-.12,-.19);for(const y of [.45,1])block(f,u-.47,u+.47,y,y+.04,-.12,-.19)})}
        wall(f,-4,2.45,o,'#a5624c',BRICK);loose(SAND,PLAIN,()=>{for(const u of [.2,f.long-.2])block(f,u-.2,u+.2,-1.5,2.1,.1);block(f,0,f.long,2.1,2.45,.16);block(f,0,f.long,-4,-.85,.12)})}
      for(let i=0;i<M;i++)brick(NEW.M(s,P(FROM+i*gap,37),P(FROM+(i+1)*gap,37)),[2.43])
      brick(NEW.M(s,[34.8,-15.3],[41.4,-15.3]),[1.7,4.9]);brick(NEW.M(s,[41.4,-15.3],[41.4,-28.1]),[2.2,6.4,10.6])
      // Slate above, a long roof of glass below it.
      const T=16,run=(a0,a1,t)=>a0+(a1-a0)*t,rows=[[25.55,6.2,FROM,82],[29.3,8.3,FROM+6,82],[32.2,6.1,FROM,76.6],[37.45,2.45,FROM,70]]
      for(let i=0;i<T;i++)for(let j=0;j<3;j++){const [[r,y,a0,a1],[q,w,b0,b1]]=[rows[j],rows[j+1]],t=i/T,v=(i+1)/T;up(j<2?SLATES:'#8fa3ac',j<2?SLATE:PLAIN,R(run(a0,a1,t),r,y),R(run(a0,a1,v),r,y),R(run(b0,b1,v),q,w),R(run(b0,b1,t),q,w))
        if(j===2)loose('#d5dbdb',PLAIN,()=>{for(const c of [0,.5])k.beam(R(run(a0,a1,t+c/T),r,y+.05),R(run(b0,b1,t+c/T),q,w+.05),.09,.07);for(const c of [.33,.66]){const h=t=>{const g=R(run(a0,a1,t),r,y+.05),l=R(run(b0,b1,t),q,w+.05);return g.map((n,o)=>n+(l[o]-n)*c)};k.beam(h(t),h(v),.06,.05)}})}
      const A=R(82,29.3,8.3),B=W(s*37.6,-24.2,8.3),C=W(s*25.5,-28.1,6.2),slate=(...w)=>up(SLATES,SLATE,...w)
      slate(R(FROM,25.55,6.2),R(FROM+6,29.3,8.3),R(FROM,32.2,6.1));slate(R(82,25.55,6.2),C,A);slate(C,W(s*41.5,-28.1,6.2),B,A);slate(W(s*41.7,-28.1,2.45),W(s*41.7,-15,2.45),B);slate(W(s*41.7,-28.1,6.2),W(s*41.7,-28.1,2.45),B);slate(W(s*41.7,-15,2.45),R(70,37.45,2.45),R(76.6,32.2,6.1),A,B)
      loose(SLATES,PLAIN,()=>{k.beam(A,B,.3,.16);for(const c of [C,W(s*41.7,-15,2.45)])k.beam(c===C?A:B,c,.24,.12);for(let i=0;i<T;i++)k.beam(R(run(FROM+6,82,i/T),29.3,8.32),R(run(FROM+6,82,(i+1)/T),29.3,8.32),.3,.14)})
      // Steps from the gravel up to the open corner.
      for(let i=0;i<9;i++)slab([[s*24.2,-28.6-.38*(9-i)],[s*28.4,-28.6-.38*(9-i)],[s*28.4,-28],[s*24.2,-28]],-5,-3.4+i*.26,'#8c857a',ASHLAR)
      inside.push(s)
    }
  })
  item(['Temple of the Sun','Sonnentempel'],['Middle of the New Palace and once its great hall. Pairs of glittering columns stand on rough rock; on the dome Apollo drives the four horses of the sun. The first group was melted down long ago, this one is a copy.','Mitte des Neuen Schlosses und einst sein Festsaal. Paare glitzernder Säulen stehen auf rohem Fels, auf der Kuppel lenkt Apoll die vier Sonnenpferde. Die erste Gruppe wurde längst eingeschmolzen, diese ist nachgebildet.'],()=>{
    const [cx,cz]=NEW.at(0,0),side=(i,ap,h)=>{const t=i*.7854,n=[Math.sin(t),-Math.cos(t)],d=[-Math.cos(t),-Math.sin(t)];return NEW.G([n[0]*ap-d[0]*h,n[1]*ap-d[1]*h],[n[0]*ap+d[0]*h,n[1]*ap+d[1]*h])}
    const order=(f)=>{loose(RED,PLAIN,()=>block(f,0,f.long,4.65,4.95,.1,-.6));loose(BLUE,PLAIN,()=>block(f,0,f.long,4.95,5.4,.04,-.6));loose(CORNICE,PLAIN,()=>{block(f,0,f.long,5.4,5.6,.3,-.6);block(f,0,f.long,5.6,5.8,.48,-.6);block(f,0,f.long,5.8,6.05,.68,-.6,.5)})}
    for(let i=0;i<8;i++){
      const flat=i%2===0,f=side(i,flat?6.3:6.15,flat?2.4:2.76),L=f.long,c=L/2
      if(flat){
        wall(f,-2,4.7,[[f.at(c),-.35,'round',1.8,4.2,.35,'pane']],RED);order(f)
        loose(WHITE,PLAIN,()=>{arch(f,c,-.35,2.95,.76,.14,-.12,10);block(f,c-.05,c+.05,-.35,3.7,-.12,-.33);block(f,c-.85,c+.85,2.55,2.7,-.1,-.33);for(const s of [-1,1]){block(f,c+s*.42-.38,c+s*.42+.38,-.35,.55,-.14,-.33);block(f,c+s*.4-.02,c+s*.4+.02,.55,2.55,-.16,-.33);k.beam(spot(f,c,-.16,2.75),spot(f,c+s*.6,-.16,3.35),.05)}for(const y of [1.05,1.55,2.05])block(f,c-.8,c+.8,y,y+.04,-.16,-.33)})
        loose(PALE,PLAIN,()=>{arch(f,c,2.95,2.95,.92,.22,.12,12);for(const s of [-1,1]){block(f,c+s*1.08-.2,c+s*1.08+.2,2.7,2.95,.22)}});for(const s of [-1,1]){loose(BLUE,PLAIN,()=>block(f,c+s*1.08-.13,c+s*1.08+.13,-.1,2.7,.14))}
        // The golden face of the sun with its rays.
        loose(GOLD,PLAIN,()=>{const y=4.45,disc=Array.from({length:12},(_,j)=>spot(f,c+Math.cos(j*.5236)*.32,.42,y+Math.sin(j*.5236)*.32));k.polygon(disc);for(let j=0;j<14;j++){const a=j*.4488,l=j%2?.62:.85;k.beam(spot(f,c+Math.cos(a)*.25,.32,y+Math.sin(a)*.25),spot(f,c+Math.cos(a)*l,.3,y+Math.sin(a)*l*.8),.1,.08)}for(const s of [-1,1])for(let j=0;j<4;j++){const g=t=>spot(f,c+s*(.6+t*.75),.24,4.25-t*t*.75);k.beam(g(j/4),g((j+1)/4),.18,.2)}})
        balustrade(f,0,L,6.05,{h:1.25,every:3.2,step:.3,ink:'#75716a',out:.15,pier:.3});loose('#a09a8c',PAVING,()=>{for(let j=0;j<4;j++)block(f,c-1.6-j*.1,c+1.6+j*.1,-1.6,-.4-j*.2,.9+j*.32,0)})
      }else{
        // Hollow sides with a window, a gable and a gilded balcony.
        const b=[f.at(0),f.at(1.55,-.5),f.at(L-1.55,-.5),f.at(L)],w=F(b[1],b[2]),h=w.long/2;for(const g of [F(b[0],b[1]),F(b[2],b[3])])wall(g,-2,4.7,[],RED)
        wall(w,-2,4.7,[[w.at(h),-.1,'rect',1.35,3.1,.25,'pane']],RED);loose(SAND,PLAIN,()=>{for(const s of [-1,1])block(w,h+s*.82-.15,h+s*.82+.15,-.1,3.1,.07);block(w,h-.97,h+.97,3,3.25,.1)});loose(BLUE,PLAIN,()=>{for(const s of [-1,1])block(w,h+s*1.09-.1,h+s*1.09+.1,-.1,3.3,.05)})
        loose(WHITE,PLAIN,()=>{block(w,h-.05,h+.05,-.1,3,-.08,-.24);block(w,h-.68,h+.68,1.6,1.72,-.06,-.24);for(const s of [-1,1])block(w,h+s*.35-.02,h+s*.35+.02,.4,3,-.12,-.24);for(const y of [.55,1.05,2.1,2.55])block(w,h-.68,h+.68,y,y+.04,-.12,-.24)})
        loose('#4a4d50',PLAIN,()=>{block(w,h-1.15,h+1.15,3.38,3.52,.3);for(const s of [-1,1])k.beam(spot(w,h+s*1.2,.14,3.52),spot(w,h,.14,4.4),.36,.16)});loose(RED,PLAIN,()=>k.polygon([spot(w,h-1,.06,3.52),spot(w,h+1,.06,3.52),spot(w,h,.06,4.3)]));loose(GOLD,PLAIN,()=>k.polygon([spot(w,h-.5,.12,3.58),spot(w,h+.5,.12,3.58),spot(w,h+.2,.12,3.95),spot(w,h,.12,4.1),spot(w,h-.2,.12,3.95)]))
        const ring=Array.from({length:9},(_,j)=>{const a=j/8*Math.PI;return [h-Math.cos(a)*1.15,.1+Math.sin(a)*.75]});k.using({ink:ROCK,kind:RUBBLE,loose:true},()=>{ring.slice(1).forEach((q,j)=>k.quad(spot(w,ring[j][0],ring[j][1],-2),spot(w,q[0],q[1],-2),spot(w,q[0],q[1],-.2),spot(w,ring[j][0],ring[j][1],-.2)))});loose('#b7ae9d',PLAIN,()=>k.polygon(ring.map(([u,o])=>spot(w,u,o+.06,-.14))))
        loose(GOLD,IRON,()=>ring.slice(1).forEach((q,j)=>{const p=ring[j];for(const y of [-.08,.35,.78])k.beam(spot(w,...p,y),spot(w,...q,y),.045,.05);k.beam(spot(w,...p,-.1),spot(w,...p,.8),.035,.035);k.beam(spot(w,...p,-.05),spot(w,...q,.35),.03,.03);k.beam(spot(w,...p,.75),spot(w,...q,.38),.03,.03)}))
        for(const g of [F(b[0],b[1]),w,F(b[2],b[3])]){order(g);loose(CORNICE,PLAIN,()=>{block(g,0,g.long,6.05,7.15,.05,-.6);block(g,0,g.long,7.15,7.35,.25,-.7)});loose('#a7a294',PLAIN,()=>block(g,.25,g.long-.25,6.3,6.95,.09))}
      }
      // One column at each end of a side makes a pair at every corner.
      for(const u of [.42,L-.42]){const [x,z]=f.at(u,.62);k.using({ink:ROCK,kind:RUBBLE},()=>block(f,u-.62,u+.62,-2,-.12,1.2,-.1,1.35));rough(k,f.part(u-.6,u+.6,1.2),.02,1.18,-1.4,-.15,[],{step:.5,ink:ROCK})
        loose(GOLD,PLAIN,()=>{k.cone(x,z,.46,.38,-.12,.1,12);k.cone(x,z,.27,.42,3.95,4.5,10);block(f,u-.42,u+.42,4.5,4.65,1.04,.2);for(let j=0;j<4;j++){const a=j*1.571+.785;k.cone(x+Math.cos(a)*.36,z+Math.sin(a)*.36,.05,.13,4.1,4.45,5)}});loose('#a3a09b',PLAIN,()=>{k.cone(x,z,.34,.34,.1,1.6,12);k.cone(x,z,.34,.28,1.6,3.95,12)});loose(u<1?BLUE:'#5b5b62',PLAIN,()=>block(f,u-.2,u+.2,-.1,4.6,.1))
        loose(RED,PLAIN,()=>block(f,u-.48,u+.48,4.65,4.95,1.1,-.1));loose(BLUE,PLAIN,()=>block(f,u-.46,u+.46,4.95,5.4,1.06,-.1));loose(CORNICE,PLAIN,()=>{block(f,u-.55,u+.55,5.4,5.6,1.25,-.1);block(f,u-.64,u+.64,5.6,5.8,1.42,-.1);block(f,u-.72,u+.72,5.8,6.05,1.58,-.1,1.42);block(f,u-.45,u+.45,6.05,7.15,.9,-.1);block(f,u-.55,u+.55,7.15,7.35,1.05,-.1)});loose('#a7a294',PLAIN,()=>block(f,u-.28,u+.28,6.3,6.95,.94,.8))}
      // Oval dormers in cream frames under golden garlands.
      const g=side(i,5.15,1.05);loose('#d9cfb6',PLAIN,()=>{block(g,0,2.1,7.3,7.7,.12,-1);block(g,0,.42,7.7,9.5,0,-1);block(g,1.68,2.1,7.7,9.5,0,-1);block(g,.42,1.68,9.25,9.5,0,-1);block(g,.42,1.68,7.7,7.85,0,-1);for(const s of [-1,1])block(g,1.05+s*1.05-.14,1.05+s*1.05+.14,7.5,9.4,.16);const q=[-1,-.6,0,.6,1].map(t=>[1.05+t*1.3,9.55+.5*(1-t*t)]);q.slice(1).forEach(([a,b],j)=>k.beam(spot(g,q[j][0],-.1,q[j][1]),spot(g,a,-.1,b),.75,.2));k.polygon([[.1,9.5],[2,9.5],[1.75,9.85],[1.05,10.05],[.35,9.85]].map(([u,y])=>spot(g,u,-.02,y)))})
      m.oval(g,1.05,8.55,.52,.72,{ink:WHITE});loose(GOLD,PLAIN,()=>{for(const s of [-1,1]){for(const [y,r] of [[8.9,.1],[8.65,.13],[8.4,.1]]){const [x,z]=g.at(1.05+s*1.05,.2);k.cone(x,z,r,r*.5,y-.1,y+.12,5)}k.beam(spot(g,1.05,.1,9.62),spot(g,1.05+s*.62,.1,9.45),.16,.16)}const [x,z]=g.at(1.05,.1);k.cone(x,z,.2,.08,9.45,9.8,6)})
    }
    const ring=Array.from({length:8},(_,i)=>side(i,6,2.45)).map(f=>f.at(f.long));loose('#6d6a66',PLAIN,()=>k.lid(ring.reverse(),6.3))
    // A plain dome inside, for the small picture on the map, which leaves loose parts out.
    k.using({ink:'#524f50',kind:PLAIN},()=>[[4.9,6.2],[4.8,8],[4.5,9.4],[3.5,10.7],[2.3,11.6],[.6,12.3]].forEach(([r,y],i,c)=>i&&k.cone(cx,cz,c[i-1][0],r,c[i-1][1],y,16,{under:false})))
    cupola(cx,cz,[[5.1,6.2],[5,8],[4.72,9.4],[3.75,10.75],[2.6,11.75],[1.6,12.3],[1.1,12.45],[1.1,12.7],[.01,12.75]],{n:24,turn:7.5+NEW.turn,ink:'#524f50',kind:PLAIN});loose('#454344',PLAIN,()=>{const c=[[4.74,9.4],[3.77,10.75],[2.62,11.75],[1.62,12.3]];for(let i=0;i<24;i++){const a=(i*15+7.5+NEW.turn)/57.3,p=([r,y])=>[cx+Math.sin(a)*r,y,cz-Math.cos(a)*r];c.slice(1).forEach((q,j)=>k.beam(p(c[j]),p(q),.06,.07))}})
    // Apollo and the horses of the sun.
    loose(GOLD,PLAIN,()=>{
      for(const t of [-54,-18,18,54]){const a=(t+NEW.turn)/57.3,d=[Math.sin(a),-Math.cos(a)],p=(u,y,o=0)=>[cx+d[0]*u-d[1]*o,12.75+y,cz+d[1]*u+d[0]*o],h=Math.abs(t)<20?.25:0
        k.beam(p(.45,.55),p(1.35,1.05+h),.42,.5);k.beam(p(1.2,1.1+h),p(1.6,1.8+h),.2,.27);k.beam(p(1.52,1.82+h),p(1.98,1.6+h),.15,.17);k.beam(p(1.2,1.55+h),p(1.5,1.95+h),.07,.2);for(const o of [-.13,.13]){k.beam(p(1.3,1+h,o),p(1.8,1.05+h+o,o),.12,.12);k.beam(p(1.8,1.05+h+o,o),p(1.95,.72+h+o,o),.09,.09);k.beam(p(.5,.5,o),p(.75,-.05,o),.13,.15)}k.beam(p(.4,.7),p(.05,.45),.1,.12)}
      k.cone(cx,cz,.75,.55,12.7,13.1,9);const b=frame(cx,cz,NEW.turn);k.box(b,.9,.8,13.1,13.5);for(const e of [-1,1]){const [x,z]=[cx+e*.55,cz+.15];for(let i=0;i<8;i++){const g=j=>[x,13.05+Math.sin(j*.785)*.38,z+Math.cos(j*.785)*.38];k.beam(g(i),g(i+1),.08,.08)}}
    })
    figure(cx,13.4,cz+.1,1.75,{ink:GOLD,turn:NEW.turn,arm:true,n:8});loose(GOLD,PLAIN,()=>{for(let i=0;i<9;i++){const a=(i-4)*.35;k.beam([cx,14.95,cz+.12],[cx+Math.sin(a)*.55,14.98+Math.cos(a)*.5,cz+.12],.05,.05)}})
  })
  // Three flights of broad curved steps down to the basin.
  const flight=(q,w,y,n,bend)=>{for(let i=0;i<n;i++){const e=q-i*.4,v=w/2+i*.16,r=Array.from({length:11},(_,j)=>{const t=j/5-1;return [t*v,e+bend*t*t]});slab([...r,[v,-6.5],[-v,-6.5]],-6,y-i*.165,i%2?'#9c9486':'#a59d8f',PAVING)}}
  flight(-24.5,13.4,-3.05,6,1.8);flight(-19,9.4,-2.05,6,1.1);flight(-13.6,8.2,-1.1,6,.7);slab([[-7.4,-9],[7.4,-9],[11.5,8.6],[-11.5,8.6]],-3,-1.08,'#a39d92',PAVING)
  for(const s of [1,-1])for(const [p,q,big] of [[5,-14.3,1],[5.7,-19.6,1],[8.6,-24.6,1],[4.2,-9.5],[13,-30.5],[15,-33.5],[17.6,-36]]){const [x,z]=NEW.at(s*p,q),y=ground(x,z)+(big?.3:0),h=big?2.5:1.6;loose(big?WHITE:'#a9593c',PLAIN,()=>big?k.box(frame(x,z,NEW.turn),1,1,y-.6,y+.85):k.cone(x,z,.28,.38,y,y+.5,8));loose('#3d5a2c',LEAVES,()=>{k.cone(x,z,.3,big?.95:.6,y+(big?.85:.5),y+(big?1.15:.7),9);k.cone(x,z,big?.95:.6,.1,y+(big?1.15:.7),y+.8+h,9)})}

  item(['Upper basin','Oberes Bassin'],['Groups of sea gods, nymphs and dragons stand in the water. On summer days their jets play every hour from May to October.','Gruppen von Meergöttern, Nymphen und Drachen stehen im Wasser. Von Mai bis Oktober springen hier stündlich die Wasserspiele.'],()=>{
    const quarter=[[0,24.6],[3.2,24],[6,22.2],[7.9,19.4],[8.4,16.9],[9.9,17.1],[12.9,15.4],[14.3,13.6],[15.5,11.5],[15.4,9.2],[16.9,7.7],[19.5,6],[21.2,3.3],[21.7,0]],half=[...quarter,...quarter.slice(0,-1).reverse().map(([p,q])=>[p,-q])],shore=[...half,...half.slice(1,-1).reverse().map(([p,q])=>[-p,q])],ring=e=>shore.map(([p,q])=>{const l=Math.hypot(p,q);return [p*(1+e/l),POND+q*(1+e/l)]}),y=-4.35
    slab(ring(-.1),y-1,y+.28,'#56705a',WATER);const [o,i]=[ring(.55),ring(0)].map(r=>r.map(q=>NEW.at(...q)));for(let j=0;j<o.length;j++){const n=(j+1)%o.length,p=([x,z],h)=>[x,h,z];k.using({ink:'#6d675c',kind:PLAIN},()=>{k.quad(p(o[n],y-1),p(o[j],y-1),p(o[j],y+.72),p(o[n],y+.72));k.quad(p(o[n],y+.72),p(o[j],y+.72),p(i[j],y+.72),p(i[n],y+.72));k.quad(p(i[j],y),p(i[n],y),p(i[n],y+.72),p(i[j],y+.72))})}
    const jet=(p,q,h,b=y+.3)=>{const [x,z]=NEW.at(p,q);loose('#e9f0f2',PLAIN,()=>{k.cone(x,z,.08,.2,b,b+h*.7,6);k.cone(x,z,.2,.03,b+h*.7,b+h,6)})},DARKER='#5c5546'
    for(const s of [1,-1]){const [x,z]=NEW.at(s*10.4,POND+.3);pile(k,x,z,2.7,2.7,y,1.5,{ink:DARKER,seed:s+3,top:.6});for(let j=0;j<5;j++){const a=j*1.257+s,b=[x+Math.cos(a)*1.45,z+Math.sin(a)*1.45];figure(b[0],y+1.1,b[1],1.7,{ink:DARKER,turn:a*57.3+90,arm:j%2===0,n:6})}figure(x,y+1.6,z,2.1,{ink:DARKER,turn:s*90,arm:true,n:7});jet(s*10.4,POND+.3,5.5,y+3)
      for(const [p,q] of [[5,-15.3],[12,-11],[9.9,8.6],[4.9,14.6]]){const [u,v]=NEW.at(s*p,POND+q);pile(k,u,v,1.15,.8,y,.95,{ink:DARKER,seed:p,turn:p*20});figure(u,y+.75,v,1.35,{ink:DARKER,turn:p*50*s,arm:p>9,n:6});loose(DARKER,PLAIN,()=>k.beam([u-.8,y+.8,v],[u+.7,y+1.15,v+.3],.3,.3));jet(s*p*.86,POND+q*.86,3.2)}}
  })
  // Gravel, lawns and hedges around the basin after the aerial picture.
  const ov=(a,b,c,n=32)=>Array.from({length:n},(_,i)=>NEW.at(Math.cos(i*6.2832/n)*a,c+Math.sin(i*6.2832/n)*b));pave(data,ov(29.5,33.5,POND-1));pave(data,[[-26,-40],[26,-40],[8,-22],[-8,-22]].map(q=>NEW.at(...q)))
  for(const s of [1,-1]){const c=[[27.5,-36.5],[29.3,-45],[30.3,-56],[29.3,-66],[26,-75],[20.6,-81.5]];c.slice(1).forEach(([p,q],i)=>{const [a,b]=c[i],l=Math.hypot(p-a,q-b),n=[-(q-b)/l*.65,(p-a)/l*.65],r=[[s*(a-n[0]),b-n[1]],[s*(p-n[0]),q-n[1]],[s*(p+n[0]),q+n[1]],[s*(a+n[0]),b+n[1]]],y=ground(...NEW.at(s*a,b));k.using({loose:true},()=>slab(r,y-1.5,y+1.5,HEDGE,LEAVES));const [x,z]=NEW.at(s*((a+p)/2-1.3),(b+q)/2),h=ground(x,z),t=frame(x,z,Math.atan2(s*(p-a),-(q-b))*57.3+NEW.turn);loose(WHITE,PLAIN,()=>{k.box(t,1.8,.5,h+.4,h+.48);k.box(t,1.8,.06,h+.48,h+.95);for(const e of [-.75,.75])k.box(frame(...[x+t.ux*e,z+t.uz*e],t.turn),.08,.45,h,h+.42)})})}

  // ---------------------------------------------------------------------- Old Palace: what stands on roofs, in the court and before the front
  item(['Old Palace','Altes Schloss'],['Built from 1715 for a court that played at being hermits: each courtier had a cell in the long low wings. Wilhelmine added a music room, a Japanese room and a cabinet of broken mirrors.','Ab 1715 für einen Hof gebaut, der Einsiedler spielte: Jeder Höfling hatte eine Zelle in den langen niedrigen Flügeln. Wilhelmine fügte Musikzimmer, Japanisches Kabinett und Spiegelscherbenkabinett hinzu.'],()=>{
    for(const [x,z] of [[-19.5,-12.9],[20,-14.8]]){cupola(x,z,[[1.32,9.6],[1.22,11.6],[1.28,12.4],[1,13.2],[.55,13.7],[.02,13.9]],{n:9,ink:ROCK,kind:RUBBLE});loose('#2f2a25',PLAIN,()=>{for(let i=0;i<9;i++){const a=i*.698+.35;k.box(frame(x+Math.cos(a)*1.17,z+Math.sin(a)*1.17,a*57.3+180),.34,.1,11.7,12.5)}})}
    for(const [x,z] of [[-9.6,-14.8],[-14.05,-14.6],[10.05,-15.7],[14.55,-15.9]])k.using({ink:ROCK,kind:RUBBLE,loose:true},()=>{k.box(frame(x,z,-3),2.3,1.3,8.2,11.4);k.box(frame(x,z,-3),2.45,1.5,11.4,11.7)})
    // Clock tower of boards with a hood of slate.
    const x=1.85,z=23.85;cupola(x,z,[[2.75,15.1],[2.82,15.35],[2.62,16.1],[2.1,17.1],[1.2,17.85],[.35,18.3],[.16,19],[.01,19.05]],{n:16,turn:11.25,ink:'#565b60',kind:SLATE});loose('#7a4a2c',WOOD,()=>k.cone(x,z,2.55,2.75,14.75,15.15,16));loose(GOLD,PLAIN,()=>{k.cone(x,z,.06,.24,19,19.25,8);k.cone(x,z,.24,.05,19.25,19.55,8)});loose('#3c3a36',IRON,()=>{k.beam([x,19.4,z],[x,21.6,z],.05);k.beam([x-.45,20.6,z],[x+.45,20.6,z],.04)})
    for(let i=0;i<8;i++){const a=(i*45+1)/57.3,g=F([x+Math.sin(a)*2.52+Math.cos(a)*-.95,z-Math.cos(a)*2.52-Math.sin(a)*.95],[x+Math.sin(a)*2.52+Math.cos(a)*.95,z-Math.cos(a)*2.52+Math.sin(a)*.95]),f=g.n[0]*Math.sin(a)-g.n[1]*Math.cos(a)>0?g:F(g.at(g.long),g.at(0));loose('#7a4a2c',WOOD,()=>block(f,-.08,1.98,11.2,14.9,0,-.4))
      if(i%2){loose(WHITE,PLAIN,()=>{k.polygon(Array.from({length:14},(_,j)=>spot(f,.95+Math.cos(j*.4488)*.68,.04,13.5+Math.sin(j*.4488)*.68)))});loose('#2c2a28',PLAIN,()=>{k.beam(spot(f,.95,.07,13.5),spot(f,1.25,.07,13.85),.07);k.beam(spot(f,.95,.07,13.5),spot(f,.75,.07,14.05),.05);for(let j=0;j<12;j++)k.beam(spot(f,.95+Math.cos(j*.5236)*.52,.06,13.5+Math.sin(j*.5236)*.52),spot(f,.95+Math.cos(j*.5236)*.62,.06,13.5+Math.sin(j*.5236)*.62),.05)})}
      else{loose('#39424b',GLASS,()=>block(f,.4,1.5,12.3,14.3,.03,0));loose(WHITE,PLAIN,()=>{for(const [a,b,c,d] of [[.34,.42,12.3,14.3],[1.48,1.56,12.3,14.3],[.92,.98,12.3,14.3],[.4,1.5,13.3,13.4],[.4,1.5,12.25,12.35],[.4,1.5,12.8,12.84],[.4,1.5,13.8,13.84]])block(f,a,b,c,d,.06,0)})}}
    // Rocks: the grotto and its neighbours in the court, the little hermitages outside.
    pile(k,1.6,18.3,2.3,1.3,-.2,6.2,{seed:2,top:.35});for(const e of [-1,1])pile(k,1.6+e*2,17.5,1,.95,-.2,3.6,{seed:4+e,top:.6});loose('#231f1b',PLAIN,()=>block(F([2.6,16.98],[.6,17.02]),.1,1.9,0,2.3,0,-.1));loose(WHITE,PLAIN,()=>arch(F([2.6,16.98],[.6,17.02]),1,0,1.5,.75,.13,.06,8))
    for(const [p,q,r,h,j] of [[-6.6,17.2,1.2,4.6,1],[8.3,16.7,1.2,4.6,2],[-6.3,-7.8,1,4.4,3],[7.9,-8.2,1,4.4,4],[-6.4,8.6,1.3,2.7,5],[8.4,8.2,1.3,2.7,6],[-6.7,-.4,1.3,2.8,7],[8,-.7,1.3,2.8,8]]){const [a,b]=OLD.at(p+.2,q);pile(k,a,b,.95,r,-.3,h+.3,{seed:j,top:.6})}
    for(const [a,b,r,h,j] of [[17.6,17.6,1.6,2.6,1],[18.2,26.4,1.9,3.1,2],[-14.2,19,1.3,3.4,3],[16.9,20,1,4.5,4]])pile(k,a,b,r,r*.95,-.6,h+.5,{seed:j,top:.5});loose('#231f1b',PLAIN,()=>k.box(frame(19.6,26.4,0),1,.5,-.3,1.7))
    for(const [p,q] of [[-6.2,4.2],[-6.2,12.8],[7.9,3.7],[7.9,12.4],[-6,-4.2],[7.7,-4.5]]){const [a,b]=OLD.at(p+.2,q);loose('#587038',LEAVES,()=>{k.cone(a,b,1,1.35,.1,1.4,8);k.cone(a,b,1.35,.5,1.4,2.7,8)})}
  })
  const oldflat=(ink,pts,h,kind=LEAVES,base)=>{const r=pts.map(q=>OLD.at(...q)),a=r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-u*z},0),y=base??Math.max(...r.map(q=>ground(...q)));k.using({ink,kind,loose:true},()=>k.solid(a>0?r:r.reverse(),y-1,y+h,{under:false}))},circle=(p,q,r,n=20)=>Array.from({length:n},(_,i)=>[p+Math.cos(i*6.2832/n)*r,q+Math.sin(i*6.2832/n)*r])
  // Court: gravel, small lawns and a round basin.
  pave(data,[[-7,-9.6],[8.8,-9.6],[8.8,18.4],[-7,18.4]].map(q=>OLD.at(...q)))
  for(const e of [-1,1]){for(const [a,b] of [[-6.6,-1.6],[11.2,16]])oldflat(LAWN,[[.9+e*1.3,a],[.9+e*2.6,a],[.9+e*2.6,b],[.9+e*1.3,b]],.06,LEAVES,.5);for(const g of [-1,1])oldflat(LAWN,[[.9+e*1.6,4.4+g*4.9],[.9+e*2.7,4.4+g*4.9],[.9+e*3.2,4.4+g*1.6],[.9+e*2.75,4.4+g*2.6]],.06,LEAVES,.5)}
  const bowl=(x,z,r,y,h)=>{k.using({ink:'#8d877b',kind:ASHLAR},()=>k.cone(x,z,r,r-.06,y-.6,y+h,22,{over:false}));k.using({ink:'#a39c8e',kind:PLAIN},()=>{for(let i=0;i<22;i++){const g=(j,s)=>[x+Math.cos(j*.2856)*s,y+h,z+Math.sin(j*.2856)*s];k.quad(g(i+1,r+.05),g(i,r+.05),g(i,r-.5),g(i+1,r-.5))}k.cone(x,z,r-.5,r-.5,y-.1,y+h,22,{over:false,under:false})});k.using({ink:'#5f7a60',kind:WATER},()=>k.lid(Array.from({length:22},(_,i)=>[x+Math.cos(i*.2856)*(r-.45),z+Math.sin(i*.2856)*(r-.45)]),y+h-.14));pile(k,x,z,.6,.5,y,.9,{ink:'#6b614f'});loose('#e9f0f2',PLAIN,()=>{k.cone(x,z,.05,.12,y+.8,y+2,6);k.cone(x,z,.12,.02,y+2,y+2.4,6)})}
  {const [x,z]=OLD.at(.9,4.4);bowl(x,z,2.55,.45,.5)}
  item(['Flower garden','Blumenparterre'],['Four lawns with borders of tulips, daffodils and pansies lead up to the front with the arms of the margraves.','Vier Rasenstücke mit Rabatten aus Tulpen, Narzissen und Stiefmütterchen führen auf die Front mit dem Wappen der Markgrafen zu.'],()=>{
    const c=[.75,-48.8];pave(data,[[-12.6,-88],[10.9,-88],[10.9,-22],[-12.6,-22]].map(q=>OLD.at(...q)))
    for(const s of [-1,1])for(const [near,far] of [[-51.8,-86],[-46,-29.6]]){const e=near<-50?-1:1,cut=(d,g)=>[[c[0]+s*(1.5+d),far-e*d],[c[0]+s*(8.6-d),far-e*d],[c[0]+s*(8.6-d),near+e*d],[c[0]+s*(5+g),near+e*d],...[.3,.7].map(t=>{const a=t*1.1+.12;return [c[0]+s*Math.cos(a)*(5.7+d),c[1]+e*Math.sin(a)*(5.7+d)]}),[c[0]+s*(1.5+d),c[1]+e*(5.5+d)]],y=Math.max(...cut(0,0).map(q=>ground(...OLD.at(...q))),...[.33,.66].map(t=>ground(...OLD.at(c[0]+s*5,far+(near-far)*t))))
      oldflat('#4c5b2c',cut(0,0),.16,LEAVES,y);oldflat(LAWN,cut(1.05,.4),.2,LEAVES,y)
      const r=cut(.5,.2);let n=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=.15;d<L;d+=.46){const [x,z]=OLD.at(a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L);loose(['#d8b13a','#c4413f','#ece6d6','#5f4d93','#d27a9a','#e08b34'][(n++*5)%6],LEAVES,()=>k.cone(x,z,.21,.1,y+.1,y+.42,4))}})
      for(const p of [1.9,8.2]){const [x,z]=OLD.at(c[0]+s*p,far-e*.4);loose('#5d4a35',WOOD,()=>k.cone(x,z,.06,.05,y,y+1.3,5));loose('#8d9c6c',LEAVES,()=>{k.cone(x,z,.3,.6,y+1.1,y+1.5,8);k.cone(x,z,.6,.25,y+1.5,y+2,8)})}}
    const [x,z]=OLD.at(...c);bowl(x,z,2.95,ground(x,z),.42);oldflat(HEDGE,[[11.3,-80],[20.6,-80],[20.6,-30],[11.3,-30]],3.4)
  })

  // ---------------------------------------------------------------------- Theatre in ruins
  item(['Theatre in ruins','Ruinentheater'],['Joseph Saint-Pierre built this Roman ruin new in 1743. The court watched plays through its row of arches; Wilhelmine herself is said to have acted here with Voltaire.','Joseph Saint-Pierre baute diese römische Ruine 1743 ganz neu. Durch ihre Bogenreihe sah der Hof den Schauspielen zu; Wilhelmine selbst soll hier mit Voltaire gespielt haben.'],()=>{
    const T=axes(66.9,-44.4,.02),b=-1.15,STONE='#bba987';pave(data,[[-7.5,-18],[7.5,-18],[8,11],[-8,11]].map(q=>T.at(...q)))
    /** A wall across the axis with openings right through: top [[p, y]…] from west to east. */
    const across=(q,t,top,open,ink=STONE)=>{for(const s of [1,-1]){const f=s>0?T.G([top[0][0],q],[top.at(-1)[0],q]):T.G([top.at(-1)[0],q-t],[top[0][0],q-t]),g=p=>s>0?p-top[0][0]:top.at(-1)[0]-p,ring=[[0,b-1.5],[f.long,b-1.5],...(s>0?[...top].reverse():top).map(([p,y])=>[g(p),y])];k.using({ink,kind:ASHLAR},()=>front(k,f,ring,open.map(([p,y,kind,w,h])=>[f.at(g(p)),y,kind,w,h,t/2+.01,'open'])))}
      const c=(p,o,y)=>{const [x,z]=T.at(p,q-o);return [x,y,z]};k.using({ink,kind:ASHLAR},()=>{top.slice(1).forEach(([p,y],i)=>{const [a,h]=top[i];if(Math.abs(p-a)>.01)k.quad(c(a,0,h),c(p,0,y),c(p,t,y),c(a,t,h));else y>h?k.quad(c(p,0,h),c(p,0,y),c(p,t,y),c(p,t,h)):k.quad(c(p,0,h),c(p,t,h),c(p,t,y),c(p,0,y))});const [w,e]=[top[0],top.at(-1)];k.quad(c(w[0],t,b-1.5),c(w[0],0,b-1.5),c(w[0],0,w[1]),c(w[0],t,w[1]));k.quad(c(e[0],0,b-1.5),c(e[0],t,b-1.5),c(e[0],t,e[1]),c(e[0],0,e[1]))})}
    // The front: a wide arch between empty doorways and two corner piers with broken tops.
    const hump=(y,r,h)=>Array.from({length:9},(_,i)=>{const t=i/4-1;return [t*r,y+h*Math.sqrt(1-t*t*.96)]})
    across(0,1,[[-6.6,b+4.9],[-3.7,b+4.75],...hump(b+4.7,3.2,.75),[3.7,b+4.8],[6.6,b+4.9]],[[0,b,'round',5.2,4.65],[-3.95,b+.45,'rect',1.15,2.95],[3.95,b+.45,'rect',1.15,2.95]])
    const f=T.G([-6.6,0],[6.6,0]);k.using({ink:STONE,kind:ASHLAR},()=>{for(const s of [-1,1]){const u=6.6+s*5.75;block(f,u-1,u+1,b-1.5,b+.75,.65,0);block(f,u-.85,u+.85,b+.75,b+3.5,.5,0);block(f,u-1.05,u+1.05,b+3.5,b+3.85,.75,0);block(f,u-.8,u+(s>0?.5:.85),b+3.85,b+5.15-(s>0?.3:0),.45,-.9);block(f,6.6+s*2.95-.36,6.6+s*2.95+.36,b,b+3.35,.2);block(f,6.6+s*2.95-.46,6.6+s*2.95+.46,b+3.35,b+3.65,.32);block(f,6.6+s*3.95-.9,6.6+s*3.95+.9,b-1,b+.42,.22)}});loose('#a4937a',ASHLAR,()=>{for(let i=0;i<17;i++){const a=(i+.5)*Math.PI/17,p=r=>spot(f,6.6+Math.cos(a)*r,.06,b+2.05+Math.sin(a)*r);k.using({tone:i%2?.92:1.08},()=>k.beam(p(2.62),p(3.3),.56,.22))}})
    // Ribs over the stage, each on its piers, with open aisles left and right.
    for(const [i,q] of [-4.1,-7.5,-10.9].entries()){across(q,.75,[[-6.2,b+4.2-i*.15],[-4.9,b+4.5],[-4.9,b+4.1],[-3.4,b+4.3],...hump(b+4.45,2.95,.75),[3.4,b+4.3],[5,b+4.4+i*.2],[5,b+4.05],[6.2,b+4.3]],[[0,b,'round',5.2-i*.1,4.6],[-4.3,b,'round',1.7,3.4],[4.3,b,'round',1.7,3.4]]);const g=T.G([-6.6,q],[6.6,q]);k.using({ink:'#a99878',kind:ASHLAR},()=>{for(const s of [-1,1])block(g,6.6+s*3.05-.42,6.6+s*3.05+.42,b+2.05,b+2.35,.16,-.95)})}
    // Side walls of rough piers with gaps.
    for(const s of [-1,1])for(const [q0,q1,h] of [[-1,-2.4,4.6],[-3.8,-5,4.4],[-7.2,-8.4,4.7],[-10.6,-11.8,4.3]]){const r=[[s*6.7,q0],[s*5.7,q0],[s*5.7,q1],[s*6.7,q1]].map(q=>T.at(...q));k.using({ink:STONE,kind:ASHLAR},()=>k.solid(s>0?r:r.reverse(),b-1.6,b+h));const o=s>0?T.G([6.7,q0],[6.7,q1]):T.G([-6.7,q1],[-6.7,q0]);k.using({ink:'#a99878',kind:ASHLAR,loose:true},()=>{for(let y=.3;y<h-.4;y+=.75)block(o,.05,o.long-.05,b+y,b+y+.38,.22)})}
    // The far end is taller, with broken columns in pairs.
    across(-14.9,1,[[-6.4,b+5.9],[-5.2,b+6.1],[-4.7,b+5.5],[-3,b+5.7],[-2.2,b+5.2],[0,b+5.5],[1.4,b+5.2],[2.6,b+5.6],[4.6,b+5.35],[5.3,b+5.7],[6.4,b+5.6]],[[0,b,'round',5,4.4]]);const e=T.G([6.4,-15.9],[-6.4,-15.9]);k.using({ink:STONE,kind:ASHLAR},()=>{for(const u of [1.6,11.2]){block(e,u-1.45,u+1.45,b-2.5,b+.7,1.3,0);block(e,u-1.45,u+1.45,b+4.3,b+4.85,1.2,0);block(e,u-1.6,u+1.6,b+4.85,b+5.1,1.4,0)}block(e,0,12.8,b-2.6,b-.1,1.6,0)});loose('#a99878',PLAIN,()=>{for(const u of [.75,2.45,10.35,12.05]){const [x,z]=e.at(u,.68);k.cone(x,z,.44,.34,b+.7,b+4,10);k.cone(x,z,.34,.5,b+4,b+4.3,8)}})
  })
  data.around.areas=data.around.areas.filter(([kind,[r]])=>{const [x,z]=r[0],[p,q]=NEW.back(x,z),[a,b]=OLD.back(x,z);return !(kind<4&&(Math.abs(p)<32&&q>-96&&q<-30||Math.abs(a)<14&&b>-90&&b<19))})
}

const near=(x,z)=>Math.hypot(x-1.85,z-23.85)<3.3
export const castle=surveyed({
  id:'eremitagebayreuth',name:['Hermitage, Bayreuth','Eremitage, Bayreuth'],place:['Germany','Deutschland'],spot:[11.62485,49.94897],zero:383,survey:170,reach:170,
  clear:(x,z)=>{const [p,q]=NEW.back(x,z),[a,b]=OLD.back(x,z);return Math.abs(p)<43.5&&q>-30&&q<10||Math.abs(p)<33&&q<-28&&q>-93||Math.abs(p)<10&&q>5&&q<22||Math.abs(a)<30&&b>-25&&b<37||a>-14&&a<22&&b>-90&&b<-20||x>52&&x<80&&z>-63&&z<-24},
  look:{wall:['#c6b596',ASHLAR],trim:'#8a5a46',eaves:.42,finial:0,chimneys:false,openings,windows:{kind:'rect',wide:1.1,high:1.45,every:3.4,story:2.9,from:.6},parts:[
    [0,-15,{windows:null,roof:['#96503f'],paint:(x,y,z)=>near(x,z)&&y>9?['#7a4a2c',WOOD]:z>17?[STONES,RUBBLE]:z>-9.5&&Math.abs(x)<17||z>-6.5?['#bba885',ASHLAR]:z<-9.5&&Math.abs(x)<9?['#d2c09b',ASHLAR]:undefined,paintRoof:(x,y,z)=>near(x,z)&&y>15?['#565b60',SLATE]:y<4&&z>15&&(x>16||x<-13)?[ROCK,RUBBLE]:undefined}],
    [-97,88,{skip:true}],[-75,75,{skip:true}],[-120,75,{skip:true}],
    [88,-14,{windows:null,roof:['#96503f'],name:['Water tower','Wasserturm'],text:['From a tank in this tower the water ran down to the fountains.','Aus einem Behälter in diesem Turm lief das Wasser zu den Fontänen hinab.']}],
    [129,19,{roof:['#a55a45'],name:['Stables','Marstall'],text:['Stables and farm buildings of the margraves, today with an inn.','Ställe und Wirtschaftsgebäude der Markgrafen, heute mit Gasthaus.']}],
    [-45,25,{wall:['#a5624c',BRICK]}]
  ]},more,
  about:['The ground, the plan and the heights come from the official 3D survey of today. Fronts, portals, windows, rocks and figures are drawn by hand after about 40 photographs, the gardens after the aerial picture. The windows towards the inner court, the back of the Temple of the Sun and the size of the theatre in ruins are estimated. Both wings of the New Palace are drawn alike. The survey does not show the inside.','Gelände, Grundriss und Höhen stammen aus der amtlichen 3D-Vermessung von heute. Fronten, Portale, Fenster, Felsen und Figuren sind von Hand nach etwa 40 Fotografien gezeichnet, die Gärten nach dem Luftbild. Die Fenster zum Innenhof, die Rückseite des Sonnentempels und die Maße des Ruinentheaters sind geschätzt. Beide Flügel des Neuen Schlosses sind gleich gezeichnet. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['A park of the margraves outside Bayreuth with two palaces, grottoes and an artificial ruin.','Ein Park der Markgrafen vor Bayreuth mit zwei Schlössern, Grotten und einer künstlichen Ruine.']]],
  mini:{view:[[-97,2,78],357,17,112],foot:-3.4},home:[[-97.5,1,72],357,11,88],
  sights:[[['Temple of the Sun','Sonnentempel'],[-97,4,82],0,8,48],[['Old Palace','Altes Schloss'],[0,4,-16],352,13,82],[['Court with the grotto','Hof mit der Grotte'],[1,2,8],352,34,55],[['Theatre in ruins','Ruinentheater'],[67,1,-50],168,9,24],[['From above','Von oben'],[-25,0,20],345,55,330]],
  story:[['Margrave Georg Wilhelm built the Old Palace in 1715. His courtiers slept in cells and ate plain soup, as a game for summer days. In 1735 Margrave Friedrich gave it to his wife Wilhelmine, the favourite sister of Frederick the Great.','Markgraf Georg Wilhelm baute das Alte Schloss 1715. Seine Hofleute schliefen in Zellen und aßen einfache Suppen, ein Spiel für Sommertage. 1735 schenkte es Markgraf Friedrich seiner Frau Wilhelmine, der Lieblingsschwester Friedrichs des Großen.'],
    ['She wrote, painted and composed, and made the park a stage: Joseph Saint-Pierre built her a theatre in the shape of a Roman ruin in 1743 and the New Palace from 1749. It was burned in 1945 and rebuilt outside.','Sie schrieb, malte und komponierte und machte den Park zur Bühne: Joseph Saint-Pierre baute ihr ab 1743 ein Theater in Gestalt einer römischen Ruine und ab 1749 das Neue Schloss. Es brannte 1945 und wurde außen wieder aufgebaut.']],
  sources:[['Bavarian Palace Administration: Old Palace','https://www.schloesser.bayern.de/deutsch/schloss/objekte/bay_as.htm']]
})
