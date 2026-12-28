import {carpenter,F,front,spot} from './timber.js'
import {ASHLAR,DARK,GLASS,IRON,outline,PLAIN,PLASTER,rect,RUBBLE,TILES} from './kit.js'

// Rothenburg's fine buildings, by hand after photographs, on the walls and roofs of Bavaria's survey: town hall, St James's, the market houses,
// the little yellow house at the Plönlein and the gate towers. Metres east (x) and south (z) of the frame of rothenburg.js, heights above 425 m.
const WHITE='#f3f0e7',SAND='#bda375',CARVED='#cdb78d',COPPER='#6f9c8a',BLACK='#2c2b2d',STONE='#a3957d',QUOIN='#8f836f',PANE='#39434b',LEAD='#4a4f50'
/** Bodies of the survey that are drawn here instead: [x, z] inside each. */
const GONE=[[47,168]]
/** The rings of the gate towers, from the corner that lies most to the west, against the clock on a map. */
const ROEDER=[[324.3,-110.3],[331.9,-106.2],[335.6,-113.6],[328.3,-117.7]],MARKUS=[[126.6,-136.8],[133.4,-137.1],[133,-143.9],[126.1,-143.5]],KLINGEN=[[-218.9,-483],[-212.3,-483.1],[-213.1,-488.7],[-219.5,-488.6]]
const SPITAL=[[104.2,531.3],[111,530.3],[109.1,523.3],[102.3,525.5]],WEISS=[[60.4,-261.1],[64,-255],[69.5,-258.2],[65.4,-264.6]],GALGEN=[[312.4,-402.5],[316.5,-394.2],[323.6,-398.1],[319.4,-406.2]],SIEBER=[[57.6,209],[59,215.9],[66.3,214.4],[64.9,207.5]],BURG=[[-327.1,-92.7],[-322.8,-88.4],[-317.7,-92.7],[-321.2,-97.2]]
/** What the houses known from photographs look like, for oldtown.js. */
export const STYLES=[
  [-55,-160,{wall:SAND,kind:ASHLAR,roof:'#7d5546',cap:23.4}],[-76,-140,{wall:WHITE,kind:PLASTER,roof:'#94594a',cap:34}],[-120,-228,{wall:'#b6a180',kind:ASHLAR,roof:'#9c6450',cap:41}],[-31,-180,{wall:WHITE,open:[.16,.987],roof:'#a2634e',cap:22.5}],
  [0,-125,{wall:'#e2836a',open:[-.984,.175],roof:'#8f5744',timber:false}],[0,-139,{wall:'#ecd68a',open:[-.982,.187],roof:'#8e5a48',timber:false}],[-3,-149,{wall:'#dd9f58',open:[-.993,.12],roof:'#8c5442',timber:false}],[-3,-156,{wall:'#dd9f58',open:[-.993,.12],roof:'#8c5442',timber:false}],[-4,-166,{wall:'#ece8dc',open:[-.993,.12],roof:'#b0614a',timber:false}],
  [-5,-178,{wall:'#e3cf86',timber:false}],[-8,-186,{wall:'#a8453c',timber:false}],[-7,-192,{wall:'#ddd6c6',timber:'#8a3a33'}],[-58,-108,{wall:'#ece9e0',open:[.992,-.125],timber:BLACK,roof:'#8c5a49'}],[-45,-99,{wall:'#e9e2d0',timber:'#7d3f35',floors:4}],[-21,-105,{wall:'#a9b9a4',timber:false}],[-19,-97,{wall:'#dcc7a2',timber:false}],[0,-108,{wall:'#93a99a',timber:false}],
  [-46,-185,{wall:'#ecd9a0',timber:false}],[-54,-185,{wall:'#ecd9a0',timber:false}],[-41,-185,{wall:'#dca39a',timber:false}],[-61,-185,{wall:'#ecd9a0',timber:false}],
  [32,150,{wall:'#dcb18c',timber:false}],[33,160,{wall:'#e6cda3',timber:false}],[31,169,{wall:'#c9cba4',timber:'#7c4038'}],[31,177,{wall:'#ddd3bd',timber:'#7c3b34'}],[47,178,{wall:'#dba99c',timber:false}],[46,189,{wall:'#ebe7dc',timber:false}],[50,196,{wall:'#ebe7dc',timber:false}],[62,166,{wall:'#a9c3dc',timber:false}],[62,186,{wall:'#8eb0d8',timber:false}],[67,196,{wall:'#ecd5a8',timber:false}],[60,155,{wall:'#ded3b8',timber:false}],
  // Towers and gates: walls of stone, without the windows of a house.
  ...[[329,-112],[340,-106],[129.5,-140],[318,-400],[-321.7,-92.5],[62,211.5],[-41,-470],[-125,-475],[284,-493],[350,-187],[352,-268],[300,-9],[264,49],[207.5,108],[111,192],[-279,-354],[-289,-234],[-336,-106],[-313,-35],[-109,29],[-78,45],[-10,343],[23,265],[-71,434],[-49,510],[-68,448],[-23,585],[107,528]].map(q=>[...q,{wall:STONE,kind:RUBBLE,roof:'#9d5c48',whole:true}]),
  [-215.5,-486,{wall:STONE,kind:ASHLAR,roof:'#9d5c48',cap:19}],[130.5,-480.5,{wall:STONE,kind:RUBBLE,roof:'#9d5c48'}],[65,-260,{wall:'#dccabd',kind:PLASTER,roof:'#a5604b',cap:35.4}],[32.5,219.5,{wall:'#e9e2d2',kind:PLASTER,roof:'#9d5c48'}],[-339,-84,{wall:'#dda18a',kind:PLASTER,roof:'#a2604c'}],[-334.6,-77,{wall:'#dda18a',kind:PLASTER,roof:'#a2604c'}],
  ...[[73,523],[34,557],[-214,-509],[109.4,552.4],[-246,-519.7],[-221,-521]].map(q=>[...q,{wall:STONE,kind:RUBBLE,roof:'#8f5b49'}]),
  [-238.9,-530.5,{wall:STONE,kind:ASHLAR,roof:'#8f5b49'}],[-223,-93,{wall:'#b9a683',kind:ASHLAR,gothic:{w:1.7,h:8,y:4},roof:'#8f5a49'}],[3,11,{wall:'#b9a683',kind:ASHLAR,gothic:{w:1.6,h:6,y:3.5}}]
]
export const gone=b=>GONE.some(([x,z])=>b.foot[0]&&b.points.some(p=>Math.hypot(p[0]-x,p[2]-z)<7)&&Math.hypot(b.foot[0].reduce((s,p)=>s+p[0],0)/b.foot[0].length-x,b.foot[0].reduce((s,p)=>s+p[1],0)/b.foot[0].length-z)<2.5)

export function landmarks(k,ground){
  const m=carpenter(k,{stone:SAND,trim:CARVED,roof:COPPER,beam:BLACK}),{loose,block}=m
  const lay=(f,u0,u1,y0,y1,o)=>k.quad(spot(f,u0,o,y0),spot(f,u1,o,y0),spot(f,u1,o,y1),spot(f,u0,o,y1)),flat=(f,ring,o,ink,kind=PLAIN)=>loose(ink,kind,()=>k.polygon(ring.map(([u,y])=>spot(f,u,o,y))))
  const sides=ring=>ring.map((a,i)=>F(a,ring[(i+1)%ring.length])),band=(f,y,h=.28,o=.14,ink=CARVED,a=0,b=f.long)=>loose(ink,PLAIN,()=>block(f,a-o*.7,b+o*.7,y,y+h,o))
  /** n lights side by side, c their middle, y the sill: a frame, the panes and their bars; shut: colour of open shutters, closed: of shut ones. */
  const win=(f,c,y,w=.85,h=1.45,{n=1,gap=.14,rim=.15,frame=CARVED,wood='#f1efe6',cross=.62,shut,closed,o=.04,flowers=false}={})=>{
    const all=n*w+(n-1)*gap,a=c-all/2,b=c+all/2
    if(shut)loose(shut,PLAIN,()=>{lay(f,a-rim-w*.62,a-rim,y,y+h,o+.02);lay(f,b+rim,b+rim+w*.62,y,y+h,o+.02)})
    if(rim)loose(frame,PLAIN,()=>{lay(f,a-rim,b+rim,y-rim,y+h+rim,o);k.quad(spot(f,a-rim-.05,o+.14,y-rim),spot(f,b+rim+.05,o+.14,y-rim),spot(f,b+rim+.05,o,y-rim+.12),spot(f,a-rim-.05,o,y-rim+.12))})
    for(let i=0;i<n;i++){const q=a+i*(w+gap)
      if(closed){loose(closed,PLAIN,()=>lay(f,q,q+w,y,y+h,o+.04));continue}
      if(wood)loose(wood,PLAIN,()=>lay(f,q,q+w,y,y+h,o+.02))
      loose(PANE,GLASS,()=>{const e=wood?.06:.03,v=y+h*cross;for(const [y0,y1] of cross?[[y+e,v-e/2],[v+e/2,y+h-e]]:[[y+e,y+h-e]])for(const [x0,x1] of [[q+e,q+w/2-e/2],[q+w/2+e/2,q+w-e]])lay(f,x0,x1,y0,y1,o+.05)})}
    if(flowers)m.flowers(f,a,b,y-.12,.2)
  }
  const row=(f,y,at,w,h,o)=>at.forEach(c=>Array.isArray(c)?win(f,c[0],y,w,h,{...o,...c[1]}):win(f,c,y,w,h,o))
  /** A dark opening with a round or pointed head and stones around it. */
  const arch=(f,c,y,w,h,{kind='round',ink=CARVED,wide=.35,back='#241f1c',o=.06,bars}={})=>{const q=outline(kind,w,h),Q=outline(kind,w+2*wide,h+wide)
    flat(f,q.map(([u,v])=>[c+u,y+v]),o+.03,back,DARK);loose(ink,PLAIN,()=>{for(let j=1;j<q.length;j++){const e=(j+1)%q.length;k.quad(spot(f,c+q[j][0],o+.09,y+q[j][1]),spot(f,c+Q[j][0],o+.09,y+Q[j][1]),spot(f,c+Q[e][0],o+.09,y+Q[e][1]),spot(f,c+q[e][0],o+.09,y+q[e][1]));k.quad(spot(f,c+Q[j][0],o+.09,y+Q[j][1]),spot(f,c+Q[j][0],0,y+Q[j][1]),spot(f,c+Q[e][0],0,y+Q[e][1]),spot(f,c+Q[e][0],o+.09,y+Q[e][1]))}
      if(bars){const [n]=bars;for(let i=1;i<n;i++){const u=c-w/2+w*i/n;lay(f,u-.07,u+.07,y,y+h-w*.42-Math.abs(i/n-.5)*w*.6,o+.08)}lay(f,c-w/2,c+w/2,y+h-w*.95,y+h-w*.95+.12,o+.08)}})}
  const clock=(f,c,y,r,face='#ece9df',ring='#2f3e5c',o=.1)=>{const d=(R,o,ink)=>flat(f,Array.from({length:16},(_,i)=>[c+Math.cos(i*Math.PI/8)*R,y+Math.sin(i*Math.PI/8)*R]),o,ink);d(r*1.12,o,'#c6a553');d(r,o+.02,ring);d(r*.7,o+.04,face)
    loose('#d8bb62',PLAIN,()=>{for(let i=0;i<12;i++){const t=i*Math.PI/6,q=(s,e)=>spot(f,c+Math.cos(t+e)*r*s,o+.05,y+Math.sin(t+e)*r*s);k.quad(q(.76,-.05),q(.95,-.04),q(.95,.04),q(.76,.05))}for(const [t,l] of [[1.1,.62],[2.7,.45]]){const n=[-Math.sin(t)*.05,Math.cos(t)*.05],e=[Math.cos(t)*r*l,Math.sin(t)*r*l];k.quad(spot(f,c-n[0],o+.07,y-n[1]),spot(f,c+e[0]-n[0],o+.07,y+e[1]-n[1]),spot(f,c+e[0]+n[0],o+.07,y+e[1]+n[1]),spot(f,c+n[0],o+.07,y+n[1]))}})}
  const quoins=(f,y0,y1,ink=QUOIN,ends=[1,1],w=.7,h=.5)=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y+h<=y1+.01;y+=h,i++){const q=i%2?w:w*.62;if(ends[0])lay(f,0,q,y+.02,y+h-.02,.05);if(ends[1])lay(f,f.long-q,f.long,y+.02,y+h-.02,.05)}})
  const ngon=(x,z,r,n=8,t=Math.PI/8)=>Array.from({length:n},(_,i)=>[x+Math.cos(t-i*2*Math.PI/n)*r,z+Math.sin(t-i*2*Math.PI/n)*r])
  const cones=(x,z,list,ink,n=12,kind=IRON)=>loose(ink,kind,()=>list.slice(1).forEach(([r,y],i)=>k.cone(x,z,Math.max(.01,list[i][0]),Math.max(.01,r),list[i][1],y,n,{under:false,over:false})))
  /** An open lantern: posts, a welsh cap, a ball and a vane. */
  const lantern=(x,z,r,y,h,cap,ink=COPPER,post=ink,vane=2.2)=>{loose(post,PLAIN,()=>{k.cone(x,z,r*1.25,r*1.25,y,y+.3,8);for(let i=0;i<8;i++){const t=i*Math.PI/4;k.solid(rect({x:x+Math.cos(t)*r,z:z+Math.sin(t)*r,ux:1,uz:0},.22,.22),y+.3,y+h,{over:false,under:false})}});
    cones(x,z,[[r*1.45,y+h],[r*1.35,y+h+cap*.12],[r*.95,y+h+cap*.2],[r*1.25,y+h+cap*.42],[r*1.1,y+h+cap*.62],[r*.4,y+h+cap*.85],[.06,y+h+cap]],ink);cones(x,z,[[.06,y+h+cap],[.04,y+h+cap+vane]],BLACK,5);cones(x,z,[[.02,y+h+cap+.2],[.24,y+h+cap+.45],[.02,y+h+cap+.7]],'#c8a64c',8);loose(BLACK,IRON,()=>{const t=y+h+cap+vane;k.quad([x,t-.7,z],[x+.9,t-.6,z],[x+.9,t-.15,z],[x,t-.05,z]);k.quad([x,t-.05,z],[x+.9,t-.15,z],[x+.9,t-.6,z],[x,t-.7,z])})}
  /** The front of a gabled house: ring is its outline; the measured roof closes behind it. */
  const wall=(f,ring,ink,kind=PLASTER)=>k.using({ink,kind},()=>front(k,f,ring,[]))
  /** The board or cornice along both slopes. */
  const verge=(f,ring,ink,w=.22)=>loose(ink,PLAIN,()=>ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];if(Math.abs(p[0]-q[0])>.4&&Math.abs(p[1]-q[1])>.4)k.beam(spot(f,p[0],.08,p[1]-.06),spot(f,q[0],.08,q[1]-.06),.3,w)}))

  // The town hall. Its younger wing: two storeys of windows above an arcade with a terrace.
  {
    const A=F([-46,-136.1],[-47.9,-150.9]),E=F([-48.45,-155.5],[-50.8,-173.6]),G=F([-42.7,-136.2],[-47.35,-172.4]),n=9,step=G.long/n
    for(const f of [A,E])for(const y of [10.15,14.5])band(f,y,y>12?.8:.3,y>12?.35:.14)
    for(const y of [7.9,11.4])for(const [f,at] of [[A,[3.4,6.9,10.4]],[E,[2.2,5.6,9,12.4,15.8]]])row(f,y,at,.85,1.9,{n:2,gap:.22,frame:CARVED,wood:'#5b4334'})
    for(const [f,at] of [[A,[3.4,7.5,11.5]],[E,[2.6,7,11.4,15.8]]])m.sheds(f,15.3,25.5,7.6,at.flatMap((u,i)=>[[u,16.4],[u+(i%2?.8:-.6),19],[u+.3,21.3]]),{w:1.25,h:1.05,ink:COPPER,wall:SAND})
    const open=Array.from({length:n},(_,i)=>[G.at(step*(i+.5)),.05,'round',2.75,4.7,.35,'dark'])
    k.using({ink:SAND,kind:ASHLAR},()=>front(k,G,[[0,-1],[G.long,-1],[G.long,6.9],[0,6.9]],open,.45))
    loose(SAND,ASHLAR,()=>{for(const [u,s] of [[0,-1],[G.long,1]]){const a=spot(G,u,.35,0),b=spot(G,u,-3,0),q=[[a[0],-1,a[2]],[b[0],-1,b[2]],[b[0],6.9,b[2]],[a[0],6.9,a[2]]];k.polygon(s>0?q:q.reverse())}k.quad(spot(G,0,.35,6.9),spot(G,G.long,.35,6.9),spot(G,G.long,-3.4,6.9),spot(G,0,-3.4,6.9))})
    loose(CARVED,PLAIN,()=>{for(let i=0;i<=n;i++){const c=Math.min(G.long-.45,Math.max(.45,step*i));block(G,c-.34,c+.34,-.6,5.5,.62,.3);block(G,c-.46,c+.46,5.5,5.85,.72,.3);block(G,c-.46,c+.46,-.6,.25,.7,.3)}for(let i=0;i<n;i++){const c=step*(i+.5);m.arch(G,c,.05,3.38,1.38,.3,.47,9);block(G,c-.18,c+.18,4.7,5.3,.6,.3)}})
    band(G,5.9,.3,.6);band(G,6.7,.35,.95)
    loose(CARVED,PLAIN,()=>{block(G,-.3,G.long+.3,7.85,8.05,.85,.5);for(let i=0;i<=n;i++){const c=Math.min(G.long-.2,step*i);block(G,c-.24,c+.24,7.05,8.15,.9,.45)}for(let u=.5;u<G.long;u+=.48)block(G,u-.1,u+.1,7.05,7.85,.78,.58)})
    // The gate before the stairs, with its pediment.
    const c=step*4.5;loose(CARVED,PLAIN,()=>{for(const s of [-1,1])block(G,c+s*2.1-.3,c+s*2.1+.3,-.4,6.6,1.05,.4);k.beam(spot(G,c-2.7,.8,7.1),spot(G,c,.8,8.9),.5,.3);k.beam(spot(G,c+2.7,.8,7.1),spot(G,c,.8,8.9),.5,.3);k.polygon([spot(G,c-2.6,.72,7.05),spot(G,c+2.6,.72,7.05),spot(G,c,.72,8.8)]);block(G,c-.25,c+.25,8.9,10.3,.95,.5)})
    // Steps down to the market.
    for(let i=0;i<5;i++)k.using({ink:'#a2957f',kind:ASHLAR,loose:true},()=>{const a=.7+(4-i)*.42,p=[G.at(-.4,0),G.at(-.4,a+.5),G.at(G.long*.72,a+.5),G.at(G.long*.72,0)];k.solid(p,-2.4,-.35-(4-i)*.17+.35)})
    // The stair tower, eight-sided, with its copper dome.
    const [x,z]=[-49.5,-153],ring=ngon(x,z,3.35);k.using({ink:SAND,kind:ASHLAR},()=>k.solid(ring,6.6,23.6));sides(ring).forEach((f,i)=>{for(const y of [10.4,14.4,19])band(f,y,.26,.12);band(f,23.2,.6,.4);if(f.n[0]>-.2)for(const y of [7.9,11.6,15.7,20.1])win(f,f.long/2,y+(i%2?.35:0),.75,1.7,{n:1,frame:CARVED,wood:'#5b4334'})})
    cones(x,z,[[3.75,23.75],[3.6,24.1],[3.2,25.1],[2.3,26.1],[1.3,26.7]],COPPER,16);lantern(x,z,.95,26.7,2.2,2.3,COPPER,'#5f8375',2.4);loose(COPPER,IRON,()=>ring.forEach(([a,b])=>{const q=[x+(a-x)*1.06,z+(b-z)*1.06];k.cone(...q,.35,.1,23.8,24.7,6);k.cone(...q,.16,.02,24.7,25.5,6)}))
    // The bay at the corner, with its onion.
    const bx=-46.4,bz=-132.9,B=ngon(bx,bz,2.15);k.using({ink:SAND,kind:ASHLAR},()=>k.solid(B,6.7,18.9));cones(bx,bz,[[.5,4.2],[1.3,5.2],[1.6,5.9],[2.3,6.7]],CARVED,8,PLAIN)
    for(const f of sides(B)){for(const y of [6.7,9.9,13.7,17])band(f,y,.3,.12);if(f.n[0]>-.4||f.n[1]>.3){for(const y of [7.6,10.9,14.6])win(f,f.long/2,y,.8,1.75,{frame:CARVED,wood:'#5b4334'});arch(f,f.long/2,17.5,.5,.8,{wide:.1})}band(f,18.7,.35,.3)}
    cones(bx,bz,[[2.5,19],[2.65,19.7],[2.5,20.5],[1.8,21.3],[.8,22],[.25,22.6],[.06,23.4],[.04,25.4]],COPPER,16)
    // The gable over the lane of the lords, with steps, scrolls and small pyramids.
    const S=F([-61,-129.75],[-45.5,-131.75]),s=[[7.7,13.4],[7.7,15.1],[6.2,15.6],[6.2,17.3],[4.7,17.8],[4.7,19.7],[3.3,20.2],[3.3,22],[1.9,22.5],[1.9,24.2],[.8,24.6],[.8,25.9]],c0=7.75
    const all=[...s.map(([w,y])=>[c0+w,y]),...[...s].reverse().map(([w,y])=>[c0-w,y])];k.using({ink:SAND,kind:ASHLAR},()=>{front(k,S,all,[],.12);const T=F(S.at(S.long,-.5),S.at(0,-.5));front(k,T,all.map(([u,y])=>[S.long-u,y]).reverse(),[])})
    loose(CARVED,PLAIN,()=>{for(let i=1;i<s.length;i++){const [p,q]=[s[i-1],s[i]];for(const e of [-1,1])k.beam(spot(S,c0+e*p[0],-.19,p[1]),spot(S,c0+e*q[0],-.19,q[1]),.75,.2)}for(let i=1;i<s.length;i+=2){const [w,y]=s[i];block(S,c0-w-.15,c0+w+.15,y,y+.25,.32);for(const e of [-1,1]){const [x,z]=S.at(c0+e*(w-.15),-.2);k.cone(x,z,.26,.02,y+.25,y+1.5,4)}}for(let i=1;i<9;i+=2){const [w,y]=s[i],top=s[i+2]?.[1]||26,n=Math.max(2,Math.round(w/.9));for(let j=0;j<=n;j++){const u=c0-w*.93+w*1.86*j/n;if(Math.abs(u-c0)<(s[i+2]?.[0]||9))block(S,u-.12,u+.12,y+.25,top,.24,.1)}}})
    for(const [y,at] of [[13.6,[-4.6,-1.6,1.6,4.6]],[15.9,[-3.6,-1.2,1.2,3.6]],[18.2,[-2.2,0,2.2]],[20.6,[-1,1]]])for(const u of at)win(S,c0+u,y,.6,1.1,{frame:CARVED,wood:'#5b4334',cross:0,o:.16})
    band(S,13,.35,.3);band(S,9.95,.28);band(S,6.7,.28);row(S,10.6,[2.2,5.2,8.6,11.6],.72,1.75,{n:3,gap:.12,wood:'#5b4334'});row(S,7.4,[2.2,5.2,8.6,11.6],.72,1.75,{n:3,gap:.12,wood:'#5b4334'});row(S,2.8,[1.8,11.4,13.6],.8,1.5,{n:2,wood:'#5b4334'});arch(S,7,-.6,2.1,4,{wide:.5});loose(CARVED,PLAIN,()=>{for(const e of [-1,1])block(S,7+e*1.75-.25,7+e*1.75+.25,-.6,4.3,.4);block(S,4.7,9.3,4.3,4.75,.55);k.polygon([spot(S,4.8,.4,4.75),spot(S,9.2,.4,4.75),spot(S,7,.4,6.1)])})
  }
  // Its older wing with the tower the watchman climbed.
  {
    const S=F([-77.6,-127.7],[-67.1,-129.1]),W=F([-84.2,-175],[-77.6,-127.7])
    row(S,2,[1.6,3.8,6.2,8.6],.8,1.9,{n:1,wood:'#7b7468'});row(S,6,[1.7,4,6.4,8.7],.8,2,{n:1,wood:'#7b7468'});row(S,10,[1.8,4.1,6.4,8.6],.75,1.6,{n:1,wood:'#7b7468'});row(S,14,[3.2,5.6,8],.6,1,{cross:0,wood:'#7b7468'});row(S,17,[4.2,6.4],.5,.9,{cross:0,wood:'#7b7468'})
    for(let i=0;i<7;i++)for(const s of [-1,1]){const u=5.3+s*(5.2-i*.75),y=13.7+i*1.38,[x,z]=S.at(u,-.15);if(u<8.6)loose(CARVED,PLAIN,()=>{k.cone(x,z,.24,.24,y,y+1,4);k.cone(x,z,.28,.02,y+1,y+1.9,4)})}
    for(const y of [1.6,5.6,9.6])row(W,y,Array.from({length:15},(_,i)=>2+i*3.1),.85,1.7,{n:1,wood:'#7b7468'});arch(W,24,-1,2.4,3.6,{wide:.4});m.sheds(W,13.7,23.4,5.6,Array.from({length:18},(_,i)=>[2+i*5.2%46,i%2?18.4:15.4]),{w:1,h:.8,ink:'#94594a',wall:'#7b6a58'})
    const T=[[-72.5,-133.9],[-71.8,-128.4],[-67.05,-129],[-67.7,-134.6]],x=-69.8,z=-131.5;for(const f of sides(T)){for(const y of [23.6,29.6,33.7])band(f,y,.3,.14,'#ddd6c4');for(const y of [24.6,30.2])arch(f,f.long/2,y,1.1,3.1,{kind:'pointed',back:y>28?'#c9c3b4':'#4a4a48',ink:'#ddd6c4',wide:.22})}
    const O=ngon(x,z,2.55);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(O,34,43));for(const f of sides(O)){band(f,36.6,.22,.1,'#ddd6c4');band(f,42.6,.4,.35,'#ddd6c4');win(f,f.long/2,37.6,.5,1.1,{rim:.1,cross:0,wood:'#7b7468'});win(f,f.long/2,40.4,.6,1.3,{rim:.1,cross:0,wood:'#7b7468'});loose('#3d5a52',IRON,()=>{for(const y of [43.55,44.05])k.beam(spot(f,-.2,.55,y),spot(f,f.long+.2,.55,y),.08,.08);for(let u=0;u<f.long;u+=.42)k.beam(spot(f,u,.55,43),spot(f,u,.55,44.05),.05,.05)})}
    loose(LEAD,IRON,()=>k.cone(x,z,2.9,2.9,42.95,43.05,16));lantern(x,z,1.45,43.05,3.4,3.6,'#3d4f4b','#33403e',2.2)
  }
  // The tavern of the councillors: a white gable with curved steps, the clocks and the two windows of the master draught.
  {
    const f=F([-36.6,-170.7],[-23.5,-172.8]),c=f.long/2,s=[[6.65,1.5],[6.65,13.1],[6.6,13.9],[5.6,14.5],[4.6,15.7],[4.05,17.1],[4,18],[3.1,18.6],[2.5,19.8],[2.2,21.2],[1.5,21.7],[1.1,22.5],[.75,23.5]],ring=[...s.map(([w,y])=>[c+w,y]),...[...s].reverse().map(([w,y])=>[c-w,y])],G='#d9d4c6'
    k.using({ink:WHITE,kind:PLASTER},()=>{front(k,f,ring,[],.1);front(k,F(f.at(f.long,-.45),f.at(0,-.45)),ring.map(([u,y])=>[f.long-u,y]).reverse(),[])})
    loose(G,PLAIN,()=>{for(let i=2;i<s.length;i++)for(const e of [-1,1])k.beam(spot(f,c+e*s[i-1][0],-.17,s[i-1][1]),spot(f,c+e*s[i][0],-.17,s[i][1]),.7,.18);for(const [w,y] of [[6.7,7.2],[6.7,13.1],[4.1,17.9],[2.3,21.2]])block(f,c-w-.1,c+w+.1,y,y+.3,.32);for(const [w,y] of [[6.4,13.9],[3.9,18.1],[2.1,21.4]])for(const e of [-1,1]){const [x,z]=f.at(c+e*w,-.15);k.cone(x,z,.2,.14,y,y+.7,6);k.cone(x,z,.24,.02,y+.7,y+1.4,6)}})
    const o={frame:'#8d8a80',wood:'#ddd9cd',o:.14};row(f,3,[[c-4.4],[c,{n:4,w:.62}],[c+4.4]].map(([u,q])=>[u,q||{n:2}]),.72,2.7,o);row(f,9,[-4.9,-2.9,-.8,.8,2.9,4.9].map(u=>c+u),.8,1.7,{...o,n:2,gap:.05});for(const u of [-2.7,2.7])win(f,c+u,14.9,.65,1.4,{...o,n:2,gap:.05});row(f,18.9,[c-1.75,c+1.75],.55,.9,o);win(f,c,22.1,.5,.8,o)
    clock(f,c,14.9,1.05,'#8c2f27','#2d2a28',.14);clock(f,c,17,.62,'#ece7d8','#6d6a62',.14);flat(f,[[c-1.15,18.9],[c+1.15,18.9],[c+1.15,21],[c-1.15,21]],.15,'#7f9a86');clock(f,c,19.95,.85,'#e9e3cf','#58705f',.17);loose('#6d6a62',PLAIN,()=>{block(f,c-.55,c+.55,7.9,8.5,.2);block(f,c-.35,c+.35,17.75,18.6,.45)})
    const [x,z]=[-30.3,-172.6];k.using({ink:'#3a3733',kind:PLASTER},()=>k.solid(ngon(x,z,.95),21.8,23.8));lantern(x,z,.72,23.7,3.6,2.6,COPPER,'#33302d',2.4)
    const E=F([-23.6,-172.9],[-26,-189.4]);row(E,3,[2,5,8,11,14],.75,2,{...o,n:2,o:.04});row(E,8.6,[2,5,8,11,14],.8,1.5,{...o,n:2,o:.04})
  }
  // The gables on the east side of the market, from south to north.
  {
    const f=F([-8.4,-130.5],[-6,-117]),L=f.long,R='#9e3a30',g='#5f8f7e',ring=[[0,-2],[L,-2],[L,9.1],[6.85,17.5],[0,9]]
    wall(f,ring,'#e8886e');verge(f,ring,R);for(const y of [5.5,9])band(f,y,.24,.12,'#7a3f35');for(const y of [11.6,14.2]){const t=(17.5-y)/8.5*6.6;band(f,y,.2,.1,'#7a3f35',6.85-t,6.85+t)}
    for(const y of [2.7,6.4])row(f,y,[2.4,5.6,8.9,12],.75,1.8,{n:2,gap:.1,frame:R,flowers:true});row(f,9.6,[2.9,4.9,6.9,8.9,10.9],.8,1.2,{frame:R,closed:g});row(f,12.1,[4.9,6.9,8.9],.8,1.2,{frame:R,closed:g});win(f,6.9,14.8,.8,1.2,{frame:R,closed:g})
    arch(f,2.8,-2,2.9,3.5,{ink:R});arch(f,6,-1.4,1.4,2.3,{ink:R,wide:.25});for(const c of [9,12.1]){arch(f,c,-1.5,2.1,2.7,{ink:R,wide:.3});loose('#e9e4d8',PLAIN,()=>lay(f,c-.9,c+.9,.1,.45,.13))}
  }
  {
    const f=F([-10.7,-142.6],[-8.4,-130.5]),L=f.long,c=6.1,Y='#f0dc8c',R='#93302a',n=8,h=(22.6-11.2)/n,steps=[];for(let i=0;i<n;i++){const w=6.15-i*.74;steps.push([w,11.2+i*h],[w,11.2+(i+1)*h])}
    const ring=[[0,-1.6],[L,-1.6],...steps.map(([w,y])=>[c+w,y]),...[...steps].reverse().map(([w,y])=>[c-w,y])];k.using({ink:Y,kind:PLASTER},()=>{front(k,f,ring,[],.1);front(k,F(f.at(L,-.4),f.at(0,-.4)),ring.map(([u,y])=>[L-u,y]).reverse(),[])})
    loose('#8f8777',PLAIN,()=>{for(let i=0;i<n;i++)for(const e of [-1,1]){const w=6.15-i*.74,y=11.2+(i+1)*h;block(f,Math.min(c+e*w,c+e*(w-.74))-.08,Math.max(c+e*w,c+e*(w-.74))+.08,y,y+.16,.2,-.5);k.quad(spot(f,c+e*w,.1,y-h),spot(f,c+e*w,e>0?-.4:.1,y-h),spot(f,c+e*w,-.4,y),spot(f,c+e*w,.1,y))}})
    row(f,3.9,[[2.2],[6.1,{n:3}],[10]].map(([u,q])=>[u,q||{}]),.8,1.7,{n:2,shut:R,frame:Y,o:.13});row(f,7.8,[2.2,6,10],.8,1.6,{n:2,shut:R,frame:Y,o:.13});row(f,11.6,[3.7,7.8],.7,1.4,{n:2,gap:.06,shut:R,frame:Y,o:.13});win(f,c,15.5,.7,1.4,{n:2,gap:.06,shut:R,frame:Y,o:.13});clock(f,c,19.4,.42,R,'#8f8777',.1);cones(...f.at(c,-.15),[[.12,22.6],[.05,24.2]],'#c8a64c',6)
    arch(f,6.2,-1.4,2.3,3.4,{kind:'pointed',ink:'#a39a86',wide:.4,o:.12});for(const u of [2,10.1])win(f,u,-.1,1.7,1.7,{frame:'#a39a86',wood:'#4c4a48',o:.13});loose(BLACK,IRON,()=>lay(f,4.6,5.3,2.7,3.7,.16));quoins(f,-1.6,10.8,'#c9b57c')
  }
  {
    const f=F([-12.5,-156.4],[-11.1,-144.7]),L=f.long,O='#e2a45c',S='#e8c9a0',o={frame:S,wood:'#8a5a34'},ring=[[0,-.6],[L,-.6],[L,11.7],[5.95,20.5],[0,11.4]];wall(f,ring,O);verge(f,ring,'#8d4a38');band(f,3.2,.3,.16,S);for(const y of [6.4,9])band(f,y,.22,.12,S);band(f,11.5,.24,.14,S)
    row(f,.4,[1.6,4.3,7.4,10.2],.9,2.1,{...o,n:2,gap:.1});row(f,4.2,[1.6,4.6,7.4,10.2],.72,1.7,{...o,n:3,gap:.1});row(f,7,[[1.6],[5.2,{n:5}],[9.6,{n:4}]].map(([u,q])=>[u,q||{n:3}]),.55,1.3,{...o,frame:'#a14a36'});row(f,12.3,[[4.3,{n:3}],[6.8],[8.6]].map(([u,q])=>[u,q||{}]),.6,1.2,{...o});row(f,15.4,[4.9,7],.6,1,o);win(f,6,17.7,.5,.7,o);quoins(f,-.6,11,'#c9a678')
  }
  {
    const f=F([-13.6,-170.1],[-12.3,-158.8]),L=f.long,o={frame:'#cfcabb',wood:'#6c675d'},ring=[[0,.4],[L,.4],[L,12.3],[5.6,21.8],[0,12.5]];wall(f,ring,'#efece1');verge(f,ring,'#9a4b39');for(const y of [12.3,15.3]){const t=(21.8-y)/9.4*5.5;band(f,y,.16,.1,'#d6d0c0',5.65-t,5.65+t)}
    for(const y of [2.1,5.3,8.6])row(f,y,y<3?[5.2,7.4,9.6]:[1.8,4.4,6.8,9.4],.75,1.6,o);row(f,13,[4.4,6.8],.7,1.3,o);row(f,16,[4.8,6.4],.5,.8,o);win(f,5.6,18.6,.5,.8,o);arch(f,2.2,.8,2.1,3.2,{ink:'#a39a86'});quoins(f,.4,12,'#a39a86');loose('#2f69a6',PLAIN,()=>lay(f,4.6,8.8,4.4,5,.08))
  }
  // The pharmacy in the house of Mayor Jagstheimer: black timbers and a bay with a pointed roof.
  {
    const f=F([-53.7,-105.3],[-54.95,-114.95]),L=f.long,R='#8e2f2a',ring=[[0,-3.4],[L,-3.4],[L,10.4],[4.9,18.9],[0,11.4]],P='#efece3',o={frame:BLACK,wood:P,rim:.1};wall(f,ring,P)
    m.truss(f,3.9,[[0,11.4],[4.9,18.9],[L,10.4]],[3.9,7.1,10.3,13.2,15.8],{step:1.1,ink:BLACK,w:.24,o:.07,rails:[.3,.72]});loose(BLACK,PLAIN,()=>{for(const [y,h] of [[4.1,2.9],[7.3,2.9]])for(let u=.2,i=0;u+1.1<L;u+=1.1,i++)k.beam(spot(f,u+(i%2?1:.1),.05,y),spot(f,u+(i%2?.1:1),.05,y+h*.95),.17,.08)})
    row(f,4.9,[1.6,3.8,6,8],.85,1.35,{...o,o:.09});row(f,8.1,[1.6,3.8,6,8],.8,1.3,{...o,o:.09});row(f,11,[2.9,4.9,6.9],.6,1.1,{...o,o:.09});win(f,4.9,13.8,.6,1.2,{frame:BLACK,closed:R,o:.09});row(f,1,[1.7,4.4,7.1],.85,1.6,{n:2,gap:.1,shut:R,frame:P});arch(f,4.6,-3.1,1.4,2.7,{wide:.2,ink:'#a39a86'});row(f,-2.2,[1.8,7.2],1.6,1.7,{frame:'#a39a86',wood:'#4c4a48'});loose('#2b2723',PLAIN,()=>lay(f,1.4,7.4,-.05,.55,.09))
    const [x,z]=[-54.9,-115],B=ngon(x,z,1.35);k.using({ink:P,kind:PLASTER},()=>k.solid(B,.8,9.6));cones(x,z,[[.2,-.4],[1.45,.8]],'#a39a86',8,PLAIN);for(const q of sides(B)){for(const y of [.8,3.9,7,9.4])band(q,y,.22,.08,BLACK);for(const y of [1.6,4.9,7.6])win(q,q.long/2,y,.55,1.3,{frame:BLACK,rim:.08,wood:P})}cones(x,z,[[1.75,9.5],[1.2,10.5],[.8,11.8],[.05,13.4],[.03,14.6]],'#4a4240',8,TILES)
  }
  // The fountain of St George before it.
  {
    const x=-41.2,z=-113.8,y=ground(x,z);k.using({ink:'#a89b84',kind:ASHLAR,loose:true},()=>{const r=ngon(x,z,3.1,12);k.solid(r,y-.8,y+1.35);sides(r).forEach(f=>band(f,y+1.2,.25,.14,'#b8ab92'))});k.using({ink:'#5b7a80',kind:GLASS,loose:true},()=>k.lid(ngon(x,z,2.8,12),y+1.36))
    cones(x,z,[[.75,y+1.3],[.7,y+2.6],[.42,y+2.8],[.34,y+4.4],[.42,y+4.6],[.32,y+6.6],[.62,y+6.9],[.62,y+7.2]],CARVED,10,PLAIN);loose('#c5a24a',PLAIN,()=>{k.cone(x,z,.6,.22,y+7.2,y+7.6,8);k.beam([x-.55,y+7.85,z],[x+.5,y+7.95,z],.36,.42);k.beam([x,y+8,z],[x+.02,y+8.9,z],.28,.36);k.beam([x-.4,y+9.1,z],[x+.5,y+7.4,z],.06,.06)})
  }
  // St James's: tall windows between buttresses, flying buttresses over the aisles, two towers with spires of open stonework.
  {
    const I='#c4b18e',D='#a08c6c',tall=(f,c,y,w,h)=>arch(f,c,y,w,h,{kind:'pointed',ink:I,wide:.3,back:'#3d464c',bars:[w>2?4:3]})
    // The faces of both choirs, from left to right for somebody before them.
    const choir=[[[-95.8,-227],[-92.3,-227.5]],[[-91,-227.7],[-87.5,-228.2]],[[-86.5,-228.8],[-84.3,-231.8]],[[-84,-233],[-84.6,-236.6]],[[-85.3,-237.6],[-88.1,-239.8]],[[-89.3,-240.1],[-92.9,-239.5]],[[-94.1,-239.4],[-97.6,-238.9]]]
    const west=[[[-159.1,-229.6],[-162.6,-229.1]],[[-163.7,-228.4],[-165.9,-225.6]],[[-166.1,-224.3],[-165.6,-220.8]],[[-164.9,-219.7],[-162.1,-217.6]],[[-160.9,-217.3],[-157.3,-217.9]]]
    const pier=(x,z,nx,nz,top)=>loose(I,ASHLAR,()=>{const r=(o,w,l)=>rect({x:x+nx*o,z:z+nz*o,ux:nz,uz:-nx},w,l);k.solid(r(.55,.85,1.5),-6,top*.45,{under:false});k.solid(r(.4,.8,1.1),top*.45,top,{under:false});k.cone(x+nx*.4,z+nz*.4,.42,.02,top,top+2.6,4,{under:false})})
    for(const [faces,y,h] of [[choir,2,17],[west,7.4,12]])faces.forEach(([a,b],i)=>{const f=F(a,b),next=faces[i+1];tall(f,f.long/2,y,1.9,h);band(f,21.7,.7,.3,I,-.5,f.long+.5);band(f,y-1,.3,.2,I)
      if(next){const n=[f.n[0]+F(...next).n[0],f.n[1]+F(...next).n[1]],l=Math.hypot(...n);pier((b[0]+next[0][0])/2,(b[1]+next[0][1])/2,n[0]/l,n[1]/l,17.5)}})
    // Nave and aisles, seven bays on each side.
    const south=F([-157.3,-217.75],[-109.2,-224.85]),north=F([-111.2,-236.95],[-159.1,-229.95])
    for(const [f,o] of [[south,4.5],[north,4.4]]){const n=8,s=f.long/n,sf=f===south;for(let i=0;i<n;i++){const u=s*(i+.5);tall(f,u,15.6,2.4,5.2);if(i){const q=s*i,[x,z]=f.at(q,.2),[X,Z]=f.at(q,o+.3);pier(X,Z,f.n[0],f.n[1],13.5);loose(I,PLAIN,()=>{k.beam([X,12.6,Z],[x,18.4,z],.5,.6)})}}band(f,21.6,.7,.35,I)
      const g=sf?F([-148.2,-212.8],[-114.1,-217.85]):F([-111.3,-243.3],[-145.5,-238.35]);for(let i=0;i<5;i++){const u=g.long*(i+.5)/5;tall(g,u,-1.6,2.8,9.5)}band(g,11.1,.5,.35,I)}
    for(const [ring,taller] of [[[[-109.4,-219.4],[-101.9,-220.5],[-102.9,-227.4],[-109.5,-226.4]],1],[[[-111.1,-235.4],[-104.3,-236.4],[-105.3,-242.6],[-112,-241.8]],0]]){
      const x=ring.reduce((s,p)=>s+p[0],0)/4,z=ring.reduce((s,p)=>s+p[1],0)/4
      for(const f of sides(ring)){const L=f.long;for(const [a,b] of [[25.6,32.6],[33.4,40.6]]){loose(I,PLAIN,()=>{for(let i=0;i<=6;i++)block(f,L*i/6-.11,L*i/6+.11,a,b,.22);for(let i=0;i<6;i++)k.polygon([spot(f,L*i/6,.2,b),spot(f,L*(i+.12)/6,.2,b-.9),spot(f,L*(i+.5)/6,.2,b-.12),spot(f,L*(i+.88)/6,.2,b-.9),spot(f,L*(i+1)/6,.2,b)].reverse())});for(const i of [2,3])flat(f,[[L*(i+.16)/6,a+.6],[L*(i+.84)/6,a+.6],[L*(i+.84)/6,b-1.4],[L*(i+.5)/6,b-.7],[L*(i+.16)/6,b-1.4]],.12,'#2b2a29',DARK)}
        for(const y of [12.6,18.6,25,32.8,40.8])band(f,y,.45,.3,I);for(const y of [9,21])arch(f,L/2,y,.55,1.9,{kind:'pointed',wide:.15,ink:D})
        // The balustrade with its pierced circles.
        loose('#c9c0ac',PLAIN,()=>{block(f,-.35,L+.35,41.3,41.5,.4,.2);block(f,-.35,L+.35,42.7,42.9,.42,.18);for(let u=0;u<L;u+=.85){k.beam(spot(f,u,.3,41.5),spot(f,u+.42,.3,42.7),.12,.12);k.beam(spot(f,u+.42,.3,42.7),spot(f,u+.85,.3,41.5),.12,.12)}})}
      loose('#7d705a',RUBBLE,()=>k.lid(ring,41.35))
      // The open spire: eight ribs, rings of tracery, crockets.
      const y0=41.4,y1=taller?56.2:57,r0=taller?2.75:2.2,n=8,p=(i,y,s=1)=>{const r=(r0*(1-(y-y0)/(y1-y0))*.92+.2)*s,t=i*Math.PI/4+Math.PI/8;return [x+Math.cos(t)*r,y,z+Math.sin(t)*r]}
      loose('#8d8068',PLAIN,()=>{const N=7;for(let i=0;i<n;i++){k.beam(p(i,y0),p(i,y1-1),.3,.3);for(let j=0;j<N;j++){const a=y0+(y1-y0-2)*j/N,b=y0+(y1-y0-2)*(j+1)/N;if(j<5){k.beam(p(i,a),p(i+1,b),.14,.14);k.beam(p(i+1,a),p(i,b),.14,.14)}k.beam(p(i,b),p(i+1,b),.24,.2);const [cx,,cz]=p(i,b,1.16);k.cone(cx,cz,.24,.05,b-.1,b+.4,4)}}})
      cones(x,z,[[.4,y1-1.6],[.95,y1-1.2],[.35,y1-.8],[.28,y1+.4],[.6,y1+.7],[.15,y1+1.1],[.04,y1+2.6]],'#8d8068',8,PLAIN)
    }
  }
  // The little house at the Plönlein, crooked and yellow between two streets that part before it.
  {
    const O='#dfa84e',B='#7a4a2e',N=[[50.2,162.9],[45.9,162.45]],f=F(...N),L=f.long,c=2.15,y0=-20,ring=[[0,y0],[L,y0],[L,-9.3],[c,-6],[0,-9.3]],R=[43.15,172.1],Q=[50.7,171.9]
    wall(f,ring,O);const w=F(N[1],R),e=F(Q,N[0]);wall(w,[[0,y0],[w.long,y0],[w.long,-11.7],[0,-9.3]],O);wall(e,[[0,y0],[e.long,y0],[e.long,-9.3],[0,-12]],O)
    const ridge=[f.at(c,.55),[46.9,172.3]],top=([x,z],y)=>[x,y,z],g0=f.at(L+.5,.55),g1=f.at(-.5,.55);loose('#8b5c4a',TILES,()=>{const q=(...p)=>k.quad(...p);q(top(g0,-9.75),top([42.75,172.2],-12.1),top(ridge[1],-6.2),top(ridge[0],-5.95));q(top([51.1,172],-12.4),top(g1,-9.75),top(ridge[0],-5.95),top(ridge[1],-6.2))})
    loose('#6d4636',PLAIN,()=>{k.quad(top([42.75,172.2],-12.15),top(g0,-9.8),top(ridge[0],-6.05),top(ridge[1],-6.3));k.quad(top(g1,-9.8),top([51.1,172],-12.45),top(ridge[1],-6.3),top(ridge[0],-6.05))});verge(f,[[0,-9.4],[c,-5.95],[L,-9.4]].concat([[c,-9.4]]).slice(0,3),B)
    m.truss(f,-13.2,[[0,-9.3],[c,-6],[L,-9.3]],[-13.2,-11.2,-9.2,-7.9],{step:.72,ink:B,w:.17,o:.06,rails:[.5]});loose(B,PLAIN,()=>{for(const [a,b,y,h] of [[.1,.75,-13,1.7],[4.2,3.55,-13,1.7],[.1,.7,-11,1.6],[4.2,3.6,-11,1.6],[1.45,2.1,-13,.8],[2.8,2.2,-13,.8]])k.beam(spot(f,a,.05,y),spot(f,b,.05,y+h),.15,.08)})
    const o={frame:B,rim:.06,wood:'#f4f1e8',o:.08};row(f,-10.75,[.62,1.65,2.68,3.7],.72,1,{...o});m.flowers(f,.2,4.1,-11.05,.3);row(f,-12.75,[.95,2.1,3.2],.68,.95,o);m.flowers(f,.6,3.6,-13.02,.3);loose('#6d9a90',PLAIN,()=>{lay(f,.22,.55,-12.75,-11.8,.1);lay(f,3.62,3.98,-12.75,-11.8,.1)});row(f,-8.75,[c-.34,c+.34],.5,.68,{...o,cross:0});win(f,c,-7.35,.42,.6,{...o,cross:0})
    for(const [q,y,at] of [[w,-11.6,[1.6,4.2,6.6]],[w,-14.2,[1.6,4.2,6.8,8.6]],[w,-17.6,[4.4,8]],[e,-11.9,[2,4.4,7]]])row(q,y,at,.7,1.1,{frame:B,rim:.08,wood:B});band(w,-12.6,.2,.12,B);band(e,-13.1,.2,.12,B);arch(w,6.3,-19,1.2,2.2,{wide:.12,ink:B,back:'#3b2f28'});loose('#8f4c3b',PLASTER,()=>k.solid(ngon(45.6,168.6,.5,4,.8),-9.5,-5.6))
    // The fountain where the streets part, and the wall between the upper and the lower one.
    const x=47.4,z=159.6,y=Math.max(ground(x,z),ground(x+2,z-1));k.using({ink:'#a89b84',kind:ASHLAR,loose:true},()=>{k.solid(ngon(x,z,1.35),y-1.5,y+.85);k.solid(ngon(x,z,.24,8),y+.8,y+2.7)});loose('#5b7a80',GLASS,()=>k.lid(ngon(x,z,1.15),y+.86));cones(x,z,[[.38,y+2.7],[.38,y+2.9],[.22,y+3.1],[.3,y+3.4],[.02,y+3.8]],'#a89b84',8,PLAIN)
  }
  // The gate towers. inner and outer: which side of the ring looks into the town and out.
  const top=(ring,y0,y1,{ink='#e6dfce',beam='#6a4a3a',out=.35}={})=>{const x=ring.reduce((s,p)=>s+p[0],0)/4,z=ring.reduce((s,p)=>s+p[1],0)/4,q=ring.map(p=>{const l=Math.hypot(p[0]-x,p[1]-z);return [p[0]+(p[0]-x)/l*out,p[1]+(p[1]-z)/l*out]});k.using({ink,kind:PLASTER,loose:true},()=>k.solid(q,y0,y1));for(const f of sides(q)){if(beam)loose(beam,PLAIN,()=>{for(const y of [y0,(y0+y1)/2-.1,y1-.22])block(f,0,f.long,y,y+.22,.05);for(let i=0;i<=6;i++)block(f,Math.max(0,f.long*i/6-.1),Math.min(f.long,f.long*i/6+.1),y0,y1,.04)});row(f,y1-1.75,[.25,.5,.75].map(t=>f.long*t),.6,1,{rim:.08,frame:beam||'#b8ab92',cross:0,o:.07})}}
  const slits=(f,at,ink=CARVED)=>at.forEach(([u,y,h=1.3,w=.5])=>win(f,f.long*u,y,w,h,{rim:.12,frame:ink,cross:0,wood:null})),shields=(f,y,[a,b]=['#a53b30','#d8c27a'])=>{for(const [u,v,ink] of [[.3,0,a],[.7,0,a],[.5,1.5,b]])flat(f,[[-.45,.9],[-.45,.1],[0,-.5],[.45,.1],[.45,.9]].map(([p,q])=>[f.long*u+p,y+v+q]),.1,ink)}
  {const s=sides(ROEDER);top(ROEDER,29.7,33.5,{out:.7});s.forEach(f=>slits(f,[[.5,12],[.5,20],[.5,26]]));shields(s[1],16.5);arch(s[1],s[1].long/2,1,3.4,4.6);arch(s[3],s[3].long/2,1.6,3.6,5)
    // The house over the outer gate.
    const f=F([342.6,-102.8],[345.35,-107.15]),R='#97392f',L=f.long;flat(f,[[0,1],[L,1],[L,8.9],[0,8.9]],.05,'#e9dfc0',PLASTER);loose('#8a7a4a',PLAIN,()=>{for(const y of [5.2,6.3,8.6])block(f,0,L,y,y+.2,.13);for(let i=0;i<=6;i++)block(f,Math.max(0,L*i/6-.09),Math.min(L,L*i/6+.09),5.2,8.7,.12)});row(f,6.6,[.2,.5,.8].map(t=>L*t),.7,1.25,{shut:R,rim:.06,o:.13});arch(f,L/2,1,3,4,{ink:'#a89b84',o:.07})}
  {const s=sides(MARKUS);s.forEach(f=>{slits(f,[[.28,16.6,1.2,.6],[.72,16.6,1.2,.6],[.5,11]]);quoins(f,.7,19)});const [x,z]=[129.8,-140.3];loose('#5b4a36',PLAIN,()=>k.cone(x,z,.6,1.05,25.4,26.3,9))}
  {const s=sides(KLINGEN),x=-216,z=-485.9;s.forEach(f=>{slits(f,[[.5,-2],[.5,4],[.5,10],[.5,14.4]]);band(f,17.1,.5,.35,STONE)});arch(s[0],s[0].long/2,-11.4,3,4.4);arch(s[2],s[2].long/2,-11.4,3,4.4);flat(s[0],[[1.7,-1],[4.9,-1],[4.9,8],[1.7,8]],.03,'#d5c7b0',PLASTER);clock(s[0],3.3,2.6,1,'#ece9df','#3c4a63',.06)
    for(const [a,b] of KLINGEN){k.using({ink:STONE,kind:ASHLAR,loose:true},()=>{k.cone(a,b,.3,1,12.6,14,8,{under:false});k.cone(a,b,1,1,14,17.7,8)});cones(a,b,[[1.25,17.7],[.05,20.2],[.03,21]],'#a5604b',8,TILES)}lantern(x,z,1.15,19.6,2.6,2.8,LEAD,BLACK,2.2)}
  {const s=sides(SPITAL),f=s[2];s.forEach(q=>{slits(q,[[.5,-4],[.5,1],[.5,6]]);quoins(q,-15,9)});top(SPITAL,10,12.8,{ink:'#a99a80',beam:'',out:.3});flat(f,[[1.7,-8.6],[f.long-1.7,-8.6],[f.long-1.7,7.4],[1.7,7.4]],.03,'#cdbfa9',PLASTER);slits(f,[[.5,-6.4,1,.7],[.5,-2,1,.7],[.5,2.4,1,.7]]);arch(f,f.long/2,-15,3.8,5.6);arch(s[0],s[0].long/2,-15,3.4,5)}
  {const s=sides(WEISS),x=65,z=-259.9;s.forEach((f,i)=>{quoins(f,12,34,'#a89880');band(f,33.7,.45,.35,'#b8a78f');for(const y of [15,20.5,26.5,30.6])slits(f,y>30?[[.18,y],[.82,y]]:[[.35,y,1.5,.7]]);if(i===1)clock(f,f.long/2,30.8,1.25,'#e9dcb0','#5d7f92')});for(const i of [0,2])arch(s[i],s[i].long/2,7,3.2,4.8);lantern(x,z,1.05,35.3,3.2,3.4,'#4f6f68','#4f6f68',2.2)}
  {const s=sides(GALGEN);s.forEach((f,i)=>{slits(f,[[.5,20],[.5,27],[.5,34]]);band(f,37.9,.5,.4,STONE);if(!(i%2))arch(f,f.long/2,12.4,3.2,4.8)});const x=318,z=-400.2,q=GALGEN.map(([a,b])=>[x+(a-x)*.9,z+(b-z)*.9]);top(q,38.8,41.4,{ink:'#d6c9b2',beam:'',out:0})}
  {const s=sides(SIEBER),f=s[3];s.forEach(q=>{quoins(q,-15.4,5.4,QUOIN,[1,1],1.1);band(q,5.3,.4,.3,STONE)});flat(f,[[1.35,-9.6],[f.long-1.35,-9.6],[f.long-1.35,5],[1.35,5]],.03,'#ece8de',PLASTER);slits(f,[[.5,-8.4,1.4,.8],[.5,3,1.4,.8],[.3,-1.9,.8,.5],[.7,-1.9,.8,.5]]);clock(f,f.long/2,-1.5,1,'#ece9df','#2f3e5c',.07);arch(f,f.long/2,-15.4,3.9,5.2,{ink:QUOIN,wide:.45});arch(s[1],s[1].long/2,-15.4,3.6,5);slits(s[1],[[.5,-7],[.5,0]]);lantern(62.1,211.7,.55,10.2,1.7,1.9,LEAD,BLACK,1.6)}
  {const f=F([34.5,217.8],[30.9,216.8]),e=F([34.6,221.8],[35.5,218]);for(const q of [f,e]){quoins(q,-26,-9.6);for(const y of [-13,-15.8,-18.6])slits(q,[[.5,y,1.2,.8]])}arch(f,f.long/2,-26,2.7,5,{ink:QUOIN});arch(e,e.long/2,-26,2.7,5,{ink:QUOIN})}
  {const s=sides(BURG);s.forEach(f=>slits(f,[[.5,0],[.5,6],[.5,12]]));shields(s[0],1.5);arch(s[0],s[0].long/2,-14.4,3,4.6);arch(s[2],s[2].long/2,-13.6,3,4.6)
    // The outer gate between the two houses of its guards.
    const q=F([-340.3,-79.5],[-337.8,-76.9]);k.using({ink:'#dda18a',kind:PLASTER,loose:true},()=>front(k,q,[[-.6,-14.5],[q.long+.6,-14.5],[q.long+.6,-7.4],[-.6,-7.4]],[],-.2));arch(q,q.long/2,-14.4,2.7,4.5,{ink:'#77736d',wide:.65,o:.02});band(q,-7.5,.3,.3,'#77736d',-.7,q.long+.7);loose('#77736d',PLAIN,()=>{block(q,q.long/2-.7,q.long/2+.7,-7.2,-5.6,.1);k.polygon([[-1.6,-7.2],[1.6,-7.2],[.9,-5.9],[0,-4.9],[-.9,-5.9]].map(([u,y])=>spot(q,q.long/2+u,.05,y)))})}
  // The double bridge in the valley, two rows of arches one above the other, and Mayor Toppler's small castle, a house on a tower.
  {
    const a=[-199,396],b=[-256,296],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*2.3,-(b[0]-a[0])/l*2.3],move=(p,s)=>[p[0]+n[0]*s,p[1]+n[1]*s]
    for(const f of [F(move(b,1),move(a,1)),F(move(a,-1),move(b,-1))]){
      const same=Math.hypot(f.at(0)[0]-a[0],f.at(0)[1]-a[1])<9,U=u=>same?u:l-u,open=[];for(let i=0;i<11;i++){const u=U(21+i*7.7);open.push([f.at(u),-76.2,'round',5,3.9,2.3,'open']);if(i>0&&i<10)open.push([f.at(u),-86,'round',4.8,7.9,2.3,'open'])}
      k.using({ink:'#a59a86',kind:RUBBLE,loose:true},()=>{front(k,f,[[0,-91],[l,-91],[l,-69.6],[0,-69.6]],open);for(const u of [4,9,14,102,108])k.beam(spot(f,U(u),1.5,-79),spot(f,U(u),.1,-72.2),1.1,1.2)
        const g=F(f.at(l,-.45),f.at(0,-.45));k.quad(spot(g,0,0,-70.8),spot(g,l,0,-70.8),spot(g,l,0,-69.6),spot(g,0,0,-69.6));k.quad(spot(f,0,0,-69.6),spot(f,l,0,-69.6),spot(f,l,-.45,-69.6),spot(f,0,-.45,-69.6))})
    }
    loose('#9a9082',RUBBLE,()=>{const p=(q,s)=>{const [x,z]=move(q,s);return [x,-70.7,z]};k.quad(p(a,1),p(b,1),p(b,-1),p(a,-1));k.quad(p(a,-1),p(b,-1),p(b,1),p(a,1))})
  }
  {
    const R=[[-710.7,-144.5],[-704.8,-137.3],[-698.4,-142.5],[-704.2,-149.8]],x=-704.5,z=-143.6,s=sides(R),small=R.map(p=>[x+(p[0]-x)*.82,z+(p[1]-z)*.82]),W='#e9e7df',D='#7c3a32'
    k.using({ink:'#c2a878',kind:RUBBLE,loose:true},()=>k.solid(small,-92,-84.4));k.using({ink:W,kind:PLASTER,loose:true},()=>k.solid(R,-84.5,-78.4,{over:false}))
    s.forEach((f,i)=>{const L=f.long;band(f,-84.6,.25,.12,D);band(f,-81.6,.15,.1,W);row(f,-83.6,[L*.25,L*.75],.7,.8,{frame:D,cross:0,rim:.1});row(f,-80.2,[L*.28,L*.72],.6,.8,{frame:D,cross:0,rim:.1});if(i%2){flat(f,[[0,-78.4],[L,-78.4],[L/2,-72.6]],0,W,PLASTER);win(f,L/2,-76.4,.6,.7,{frame:D,cross:0,rim:.1});verge(f,[[0,-78.4],[L/2,-72.6],[L,-78.4]],D)}
      else{const u=.35,p=(t,o,y)=>spot(f,t,o,y),half=s[1].long/2;loose('#8c5241',TILES,()=>k.quad(p(-.25,u,-78.9),p(L+.25,u,-78.9),p(L+.25,-half,-72.5),p(-.25,-half,-72.5)))}})
  }
}
