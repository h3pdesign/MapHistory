import {inValley} from './valley.js'
import town from './towns/ehrenbreitstein.js'
import {face,facesOf,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {arc,DARK,EARTH,grow,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within} from './kit.js'

// Outlines and heights are measured; façades, loopholes, gates and parapets are drawn by hand after photographs.
// All points count from the middle of the north side of the upper court; the model's own middle lies 35 m east and 70 m south of it.
const p=([x,z,...more])=>[x-35,z-70,...more],T=ring=>turned(ring.map(p))
const STONE='#978b7a',DARKER='#857a6b',YELLOW='#d9c391',PALE='#ddd0b4',RED='#8f7467',GRAVEL='#8d857a',GRASS='#6d7b45',GATE='#8f7062',SAND='#c0b49e',SHADE='#2f2925',GREEN='#5d6b62'
const story=(name,text)=>({item:{name,text}})
const RHINE=T([[-8,3.3],[-23.2,22.9],[-25.5,25.2],[-34.8,15.4],[-23.3,.8],[-21.9,-3.1],[-34.4,-35.6],[-46.8,-40.5],[-37.6,-66.2],[-30.7,-59.5]]),CURTAIN=T([[-25.5,25.2],[-20.2,19.6],[12.4,55.6],[7.9,60]])
const LAND=T([[7.9,60],[31.4,43.1],[102.6,77.8],[54.3,108.4],[44.2,114.9],[25.7,99.3],[-24.8,105.3],[-40.8,109.6],[-43.6,97.7],[30.3,86.8],[45.3,99.5],[72.9,82],[72.6,77],[33.4,57.9],[16.6,69.6]]),PORTICO=T([[-19,88.9],[-18.4,92.6],[-34.9,95.6],[-35.6,91.7]]),CHURCH=T([[-56.6,100.8],[-43.6,97.7],[-39.1,116.6],[-44.8,122.4],[-52.2,119]])
const TRAVERSE=T([[-88.6,124.2],[-82.6,107],[-81.7,106.7],[-56.6,100.8],[-52.2,119],[-66.2,139.1],[-76,132.3],[-86.1,125.3]]),PORCH=T([[-100.6,119.8],[-95.9,102.8],[-82.6,106.5],[-88.6,124.2]]),LOW=T([[-76,132.3],[-66.2,139.1],[-109.8,207],[-117.6,220.7],[-130.1,244.8],[-145.3,238.5],[-156.6,233.8],[-151.9,219.9],[-139.1,224.8],[-135.8,223.8]])
const RAVELIN=T([[38.3,-53],[86.1,-43.1],[88.1,-21.2],[91,11.1],[74.2,4.5],[67.8,27.8],[53.6,21.5],[60,-1.1],[67.4,1.2],[73.3,-4.6],[71.4,-25.1],[68.8,-29.9],[54.2,-32.9],[49.2,-26.7],[49.6,-22],[16.7,-17.5],[10.8,-32.3],[45.4,-37.3]])
const LEFT=T([[-7.5,-150.6],[-5.3,-145.3],[37.9,-41.2],[19.8,-39],[10,-62.9],[2.8,-65.5],[.8,-71.4],[5.6,-73.4],[-13.2,-119.1],[-18.2,-120.9]]),RIGHT=T([[165.8,50.9],[134.6,75.9],[125.6,64.6],[136.1,56.1],[135.8,53.6],[73.5,28.7],[78.2,11.6],[160.7,44.5],[164.5,49.3]])
const LONG=T([[219.5,-6.1],[187.3,15.4],[189.1,32.4],[165.8,50.9],[164.5,49.3],[167.1,47.1],[163,41.9],[175.2,32.1],[177.3,29.9],[179.3,25.2],[176.7,.8],[164,8.9],[159,1.1],[205.1,-28.5]]),TOWER=T([[222.5,-8.1],[216.3,-17.4],[221.7,-21],[223.2,-24.3],[222.3,-26],[220.2,-28.3],[215.7,-31.5],[209.6,-33.7],[200.5,-33.8],[198,-44.3],[202.4,-45.4],[211.4,-45.3],[217.3,-43.8],[223.5,-40.6],[227.4,-37.4],[231.8,-32.9],[233.8,-29.3],[234.7,-24.4],[233.9,-19.2],[232.3,-16.3],[230,-13.2]])
const SOUTH=T([[-148.2,292.8],[-111.5,292.1],[-111.1,310.9],[-151.5,311.8]])
// Courts whose walls are plastered yellow or show squared stone.
const YELLOWS=[T([[-46,-40],[-21,-37],[-20,0],[10,60],[17,70],[33,58],[73,77],[73,82],[45,100],[30,86],[-60,102],[-96,103],[-104,60],[-80,0]]),T([[-102,121],[-76,131],[-135,224],[-152,220],[-128,150]]),T([[73,28],[136,54],[136,57],[125,65],[60,40]])],STONES=[T([[48,-33],[70,-31],[74,-4],[60,0],[53,22],[15,10],[10,-18]]),T([[199,-34],[216,-32],[224,-25],[216,-17],[206,-29]]),T([[160,2],[177,0],[180,26],[160,44],[140,20]])]
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:RED,roof:GRAVEL,metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:'#565d64',edge:RED}),B=battler(k,m,R,{stone:STONE,trim:RED,ground}),{ruin,flag}=B
  const wall=(a,b)=>face(p(a),p(b)),dress=(f,list,out=.08)=>m.dress(f.part(0,f.long,out),list),P=([x,z],y)=>[x,y,z],mids=(L,every,edge=0)=>{const n=Math.max(1,Math.round((L-2*edge)/every)),e=(L-2*edge)/n;return Array.from({length:n},(_,i)=>edge+(i+.5)*e)}
  const pane=(w,h,ink=RED,more)=>({n:1,w,h,kind:'rect',over:false,sill:false,deep:0,frame:[ink,.16],...more})
  /** An arch painted dark on a face, with a rim of stone; back: the ink behind it. */
  const mouth=(f,u,y,r,leg,{back=SHADE,rim=RED,t=.5,out=.1,kind=PLAIN,flat=1}={})=>{loose(back,kind,()=>k.polygon([[-r,0],[r,0],...Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [Math.cos(a)*r,leg+Math.sin(a)*r*flat]})].map(([a,b])=>P(f.at(u+a,out),y+b))));if(rim)loose(rim,PLAIN,()=>arch(f,u,y,y+leg,r,t,out+.12,8))}
  /** Loopholes in threes under flat arches that are only laid into the wall, as on all outer fronts. */
  const loops=(f,y,h,every=7.2)=>{for(const u of mids(f.long,every,1)){for(const o of [-1.1,0,1.1])loose(SHADE,DARK,()=>block(f,u+o-.17,u+o+.17,y,y+h,.05));loose(DARKER,PLAIN,()=>arch(f,u,y+h,y+h-.5,2.5,.5,.035,6,28,152))}}
  const embrasures=(f,y,every=6,a=.85,b=.95)=>dress(f,[[y,mids(f.long,every,1.2),pane(a,b,RED,{frame:[RED,.24]})]])
  /** Two storeys of a court: base, windows in pairs, strips, a ledge and a plain top. */
  const court=(f,y0,y1,{ink=YELLOW,trim=ink,kind=PLASTER,strip='#cdb681',rows,every=7.4,doors=3,frame=.12}={})=>{
    const L=f.long;if(L<2.2)return;k.using({ink,kind},()=>block(f,0,L,y0-1,y1-.02,.06));loose(strip,PLAIN,()=>{block(f,0,L,y0-1,y0+.6,.12);block(f,-.1,L+.1,y1-1.9,y1-1.55,.34);block(f,-.1,L+.1,y1-.24,y1+.02,.2)})
    if(L<4)return;const c=mids(L,every,.4),e=c.length>1?c[1]-c[0]:L,ys=rows||[[y0+1.1,1.7],[y0+5.4,1.9]]
    loose(strip,PLAIN,()=>{for(let i=0;i<=c.length;i++){const u=Math.max(.45,Math.min(L-.45,c[0]+(i-.5)*e));block(f,u-.42,u+.42,y0,y1-1.9,.16);block(f,u-.58,u+.58,y1-2.3,y1-1.9,.26)}})
    c.forEach((u,i)=>ys.forEach(([y,h],j)=>{const g=Math.min(1.25,e*.2);if(!j&&doors&&i%doors===1)mouth(f,u,y0,.95,2.1,{back:GREEN,t:.22,out:.1});else{dress(f,[[y,[u-g,u+g],pane(1.02,h,trim,{frame:[trim,frame],bars:[2,3,'#59645f']})]],.1);if(j)loose(strip,PLAIN,()=>{for(const o of [-g,g])block(f,u+o-.78,u+o+.78,y+h+.28,y+h+.44,.24)})}}))
  }
  /** Outer walls: red corners and ledge, a plain top; merlon: broad merlons between gun ports. */
  const front=(f,y0,y1,rows,{merlon=true,every}={})=>{const L=f.long;loose(RED,PLAIN,()=>{block(f,-.1,L+.1,y1-1.5,y1-1.15,.3);if(L>5)for(const u of [.02,L-1.02])block(f,u,u+1,y0-2,y1-1.5,.07)});if(L>5)for(const [type,y,h] of rows)type?embrasures(f,y,h):loops(f,y,h,every);if(merlon&&L>8){const c=mids(L,5.6,.5),e=c[1]-c[0]||L;k.using({ink:STONE},()=>{for(const u of c)block(f,u-e/2+.5,u+e/2-.5,y1-.1,y1+1.05,.02,-1.1)})}}
  /** A bastion or barrack with a flat or a grassy top. How each wall looks follows from the court it stands on. */
  const work=(ring,low,top,{rows=[[0,top-4,1],[0,top-9,1]],grass=0,merlon=!grass,over=[],yellow={},stone={},base}={})=>{
    k.solid(ring,low,top);if(grass)m.hood(grow(ring,-.7),[[0,top-.03],[.9,top+grass*.75],[2.6,top+grass]],{ink:GRASS,seams:0,kind:LEAVES});else{loose(GRAVEL,EARTH,()=>k.lid(grow(ring,-.6),top+.03));k.parapet(ring,top-.02,{thick:.5,breast:.4,high:.42,merlon:9,gap:.02,loops:false})}
    for(const f of facesOf(ring)){const q=f.at(f.long/2,1.6);if(f.long<1.2||over.some(r=>within(r,...q)))continue;const y=Math.round(Math.max(low,ground(...f.at(f.long/2,2.5)))*4)/4;if(YELLOWS.some(r=>within(r,...q)))court(f,base??y,top,yellow);else if(STONES.some(r=>within(r,...q)))court(f,base??y,top,{ink:'#a79b87',kind:RUBBLE,strip:'#bdb19b',trim:'#b3a48c',...stone});else front(f,y,top,rows,{merlon})}
  }
  /** The band of masonry behind a ditch wall: path as seen from the ditch, y its top. */
  const bank=(path,low,y,wide=3.4,top=[GRASS,LEAVES])=>path.slice(1).forEach((b,i)=>{const f=wall(path[i],b),ring=turned([f.at(-.4),f.at(f.long+.4),f.at(f.long+.4,-wide),f.at(-.4,-wide)]);k.solid(ring,low,y,{top});loose(SAND,PLAIN,()=>block(f,-.3,f.long+.3,y,y+.5,.05,-.6))})

  /* ---- Main works around the upper court ---- */
  const inner=[RHINE,CURTAIN,LAND,PORTICO,CHURCH,TRAVERSE,PORCH]
  k.using(story(['Rhine Bastion','Rheinbastion'],['The long vaulted barrack above the Rhine closes the fortress towards the north. Its roof carried guns, its court side is plain and light.','Die lange gewölbte Kaserne über dem Rhein schließt die Festung nach Norden ab. Auf dem Dach standen Geschütze, die Hofseite ist schlicht und hell.']),()=>{
    work(RHINE,66,86.2,{rows:[[1,82,5.8],[0,77,1]],over:inner,base:75})
    const s=wall([-46.8,-40.5],[-37.6,-66.2]);k.using({ink:PALE,kind:PLASTER},()=>block(s,.05,s.long-.05,75,84.6,.05));dress(s,[[76.6,mids(s.long,3.4,1.4),pane(1.1,1.7)],[80.8,mids(s.long,3.4,1.4),pane(1.1,1.8)]],.1)
  })
  k.using(story(['Curtain wall','Kurtine'],['Three rows of arches face the court. On the other side the same wall shows only loopholes and the great red gate with the Prussian eagle.','Drei Reihen von Bögen öffnen sich zum Hof. Auf der anderen Seite zeigt dieselbe Mauer nur Schießscharten und das große rote Tor mit dem preußischen Adler.']),()=>{
    k.solid(CURTAIN,68,87.4);loose(GRAVEL,EARTH,()=>k.lid(grow(CURTAIN,-.5),87.43));k.parapet(CURTAIN,87.38,{thick:.5,breast:.5,high:.52,merlon:9,gap:.02,loops:false})
    const f=wall([-25.5,25.2],[7.9,60]),L=f.long,c=mids(L,4.75,.6);k.using({ink:YELLOW,kind:PLASTER},()=>block(f,0,L,71,87.38,.06));loose('#cdb681',PLAIN,()=>{for(const y of [78.9,82.5])block(f,0,L,y,y+.22,.16);block(f,0,L,86.1,86.45,.4);block(f,0,L,71,75.5,.12)})
    c.forEach((u,i)=>{mouth(f,u,75,1.7,1.5,{back:i===5?SHADE:'#a88f5e',rim:'#cdb681',t:.2,flat:.9});for(const y of [79.3,82.9]){mouth(f,u,y,1.62,.75,{back:'#b49a68',rim:'#e2cf9f',t:.16,flat:.95});for(const o of [-.55,.55])loose(SHADE,DARK,()=>block(f,u+o-.13,u+o+.13,y+.7,y+1.1,.14))}})
    const g=wall([12.4,55.6],[-20.2,19.6]),G=g.long,u=G-(c[5]-(L-G)/2);front(g,72,87.4,[],{merlon:false});for(const y of [82.6,79.2])for(const q of mids(G,6.4,.5))if(y>81||Math.abs(q-u)>3.4){for(const o of [-1,0,1])loose(SHADE,DARK,()=>block(g,q+o-.18,q+o+.18,y,y+.95,.05));loose(DARKER,PLAIN,()=>arch(g,q,y+1,y+.5,2.3,.5,.035,6,28,152))}
    for(const q of mids(G,6.4,.5))if(Math.abs(q-u)>3)loose(RED,PLAIN,()=>block(g,q-1,q+1,74.2,75.6,.05)),loose(SHADE,DARK,()=>block(g,q-.6,q+.6,74.5,75.2,.09))
    // The gate: rough blocks, a round field with the eagle over a straight lintel.
    const y=73.4;loose(GATE,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<5;i++)block(g,u+s*2.55-.85,u+s*2.55+.85,y-1+i*.92,y-.1+i*.92,i%2?.42:.34);block(g,u-3.6,u+3.6,y+3.6,y+4.1,.5);k.polygon([[-2.3,0],[2.3,0],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*2.3,Math.sin(i/8*Math.PI)*2.3])].map(([a,b])=>P(g.at(u+a,.2),y+4.1+b)));for(let i=0;i<9;i++)arch(g,u,y+4.1,y+4.1,2.3,1,i%2?.5:.42,1,i*20+.8,i*20+19.2)});loose(SHADE,DARK,()=>block(g,u-1.7,u+1.7,y-1,y+3.6,.12))
    loose('#33302c',PLAIN,()=>{const q=(a,b)=>P(g.at(u+a,.26),y+5.3+b);k.polygon([q(-.18,-.7),q(.18,-.7),q(.22,.45),q(0,.75),q(-.22,.45)]);for(const s of [-1,1])k.polygon([q(0,.2),q(s*.75,.62),q(s*.8,.1),q(s*.45,-.42)].slice(0)[s>0?'slice':'reverse']())})
  })
  k.using(story(['Land Bastion and High East Front','Landbastion und Hohe Ostfront'],['Barracks for more than a thousand men lie behind these walls. Towards the court they look like a quiet palace, towards the enemy like a cliff.','Hinter diesen Mauern liegen Kasernen für mehr als tausend Mann. Zum Hof wirken sie wie ein ruhiger Palast, zum Feind wie eine Felswand.']),()=>{
    work(LAND,62,86.2,{rows:[[1,82,5.8],[0,77.2,1],[1,72.6,8]],over:inner,base:75.2})
    const f=wall([-18.4,92.6],[-34.9,95.6]);k.solid(PORTICO,72,86.6);loose(GRAVEL,EARTH,()=>k.lid(PORTICO,86.65))
    for(const f of facesOf(PORTICO)){if(within(LAND,...f.at(f.long/2,1)))continue;const L=f.long,n=L>8?3:1,w=L/n;k.using({ink:YELLOW,kind:PLASTER},()=>block(f,0,L,74,86.58,.05));loose('#cdb681',PLAIN,()=>{block(f,-.1,L+.1,84.7,85.1,.45);block(f,-.1,L+.1,86.4,86.65,.25);for(let i=0;i<=n;i++){const u=Math.max(.6,Math.min(L-.6,i*w));block(f,u-.62,u+.62,74,84.7,.3);block(f,u-.75,u+.75,83.9,84.3,.42)}});for(let i=0;i<n;i++)mouth(f,(i+.5)*w,75,Math.min(1.9,w*.33),5.6,{back:'#6d5a3c',rim:'#e2cf9f',t:.3})}
  })
  k.using(story(['Fortress church','Festungskirche'],['The church stands inside the line of barracks, and its choir forms a part of the outer wall.','Die Kirche steht mitten in der Reihe der Kasernen, ihr Chor ist ein Teil der Außenmauer.']),()=>{
    work(CHURCH,62,87.4,{rows:[[1,82,4.5],[1,77,4.5]],over:[LAND,TRAVERSE],base:75,merlon:false});R.slates(CHURCH,87.6,[p([-49,104,89.6]),p([-46.6,115.5,89.6])],{over:-.6});flag(...p([-50,118.4]),87.5,9,'#e9e6dc')
  })
  k.using(story(['Great Traverse','Große Traverse'],['The road from the lower to the upper court passes under this block through wide arches of red sandstone.','Der Weg vom unteren in den oberen Hof führt unter diesem Bau durch weite Bögen aus rotem Sandstein.']),()=>{
    work(TRAVERSE,64,86.2,{rows:[[1,82,5]],over:[LAND,CHURCH,PORCH,LOW],base:75,merlon:true})
    // The corner on open arches.
    const c=[[-95.9,102.8],[-82.6,106.5],[-88.6,124.2],[-100.6,119.8]].map(p),faces=[[c[1],c[0]],[c[0],c[3]],[c[3],c[2]]];for(const [a,b] of faces){const f=face(a,b),L=f.long,wide=L>16?[L*.27,L*.73]:[L/2],r=L>16?2.9:3.5;ruin([[...a,83.6],[...b,83.6]],{thick:1.5,rough:0,ink:YELLOW,holes:wide.map(u=>[0,u,75.1,r*2,r+3.2,1])});for(const u of wide)loose(GATE,PLAIN,()=>{arch(f,u,75,78.4+r*.35,r,.95,.16,10)});loose('#cdb681',PLAIN,()=>block(f,0,L,84.5,84.9,.34));loose(RED,PLAIN,()=>{for(const u of [.02,L-1.12])block(f,u,u+1.1,74,84.4,.12)})}
    k.using({ink:YELLOW,kind:PLASTER},()=>k.solid(PORCH,83.5,86.2));loose(GRAVEL,EARTH,()=>k.lid(grow(PORCH,-.4),86.24));k.parapet(PORCH,86.18,{thick:.6,breast:.5,high:1.05,merlon:2.6,gap:.8,loops:false})
    const E=T([[-72.6,133.6],[-67,125.1],[-59.6,129.6],[-65.6,138.2]]);k.using({ink:YELLOW,kind:PLASTER},()=>k.solid(E,84,88.6));R.slates(E,88.6,[p([-66.2,131.7,89.7])],{over:.3})
  })

  /* ---- Lower court ---- */
  k.using(story(['Low East Front','Niedere Ostfront'],['One long storey of vaults, now a youth hostel, lines the lower court and ends in a block high above the rocks.','Ein langes Geschoss aus Gewölben, heute Jugendherberge, säumt den unteren Hof und endet in einem Block hoch über den Felsen.']),()=>{
    work(LOW,54,77.4,{rows:[[0,73.6,1]],over:[TRAVERSE],base:71,merlon:false,yellow:{rows:[[72,2.2]],every:6.2,doors:4}})
    bank([[-118.4,134.4],[-111,137],[-103,137.4],[-96,134.8],[-91,130.4],[-89,125]],64,75.1,3,[SAND,PAVING])
    const s=wall([-156.6,233.8],[-130.1,244.8]),w=wall([-151.9,219.9],[-156.6,233.8]);dress(s,[[72.8,mids(s.long,4.4,2),pane(1.2,1.5,'#d8cdb8')],[68.6,mids(s.long,4.4,2),pane(1.2,1.5,'#d8cdb8')]]);dress(w,[[72.8,mids(w.long,4.2,1.4),pane(1.2,1.5,'#d8cdb8')],[68.6,mids(w.long,4.2,1.4),pane(1.2,1.5,'#d8cdb8')]])
    const A=T([[-128.6,220.7],[-117,203.9],[-111.9,207.1],[-116.4,214.8],[-119.7,212.7],[-125.3,222.5]]);k.using({ink:YELLOW,kind:PLASTER},()=>k.solid(A,77,80.6));loose('#7d5148',PLAIN,()=>k.solid(grow(A,.35),80.6,80.95))
  })
  k.using(story(['Southern works','Südliche Werke'],['Stair tower and southern section guard the ridge down which the old road climbs from the town.','Treppenturm und Südlicher Abschnitt sichern den Grat, über den die alte Straße aus der Stadt heraufkommt.']),()=>{
    const S=T([[-127,259],[-132,268.5],[-140.4,264.1],[-135.3,254.5]]);k.solid(S,34,66);loose(GRASS,LEAVES,()=>k.lid(grow(S,-.5),66.04));k.parapet(S,65.98,{thick:.6,breast:.7,high:.72,merlon:9,gap:.02,loops:false});for(const f of facesOf(S))front(f,48,66,[[0,60.6,.8]],{merlon:false})
    R.rampart([[-130.5,244.6,65],[-135.5,254.6,64.4]].map(p),ground,{thick:1.2,sunk:4});R.rampart([[-156.6,233.8,65.4],[-151.6,241.2,65.6],[-144.6,246.6,65.4],[-140.2,252.2,65],[-143.4,262.4,64.8],[-140.4,264.1,64.8]].map(p),ground,{thick:1.3,sunk:6})
    k.solid(SOUTH,20,48.6);m.hood(grow(SOUTH,-.9),[[0,48.5],[1,49.4]],{ink:GRASS,seams:0,kind:LEAVES});k.parapet(SOUTH,48.58,{thick:.8,breast:.7,high:.72,merlon:9,gap:.02,loops:false});loose('#a45c4e',PAVING,()=>k.solid(T([[-140,296],[-128.4,295.8],[-128.2,307.6],[-139.8,307.8]]),49.2,49.75))
    const s=wall([-151.5,311.8],[-111.1,310.9]),L=s.long,g=20.4;front(s,34,48.6,[],{merlon:false});loose(RED,PLAIN,()=>{for(const u of [13.6,27])block(s,u-.5,u+.5,32,47.1,.12)});for(const y of [43.4,39.6])dress(s,[[y,[3.6,7,10.4,17,24,30.4,33.8,37].filter(u=>y>40||Math.abs(u-g)>4),pane(1.1,1)]]);loose(GATE,PLAIN,()=>{for(const o of [-1,1])block(s,g+o*2.6-.8,g+o*2.6+.8,31,37.4,.4);block(s,g-3.8,g+3.8,37.4,38.2,.6)});mouth(s,g,31.5,1.75,2.6,{t:.5,out:.3})
    const w=wall([-148.2,292.8],[-151.5,311.8]),e=wall([-111.1,310.9],[-111.5,292.1]),n=wall([-111.5,292.1],[-148.2,292.8]);front(w,28,48.6,[],{merlon:false});k.using({ink:PALE,kind:PLASTER},()=>block(w,1.1,w.long-1.1,36,47,.05));dress(w,[[42.8,mids(w.long,3.8,1.6),pane(1.2,1.5)],[38.2,mids(w.long,3.8,1.6),pane(1.2,1.5)]],.1);front(e,34,48.6,[[1,43,4.4]],{merlon:false});front(n,36,48.6,[[0,43.4,.9]],{merlon:false});mouth(n,17,35.4,1.8,2.6,{t:.5})
    for(const [r,y] of [[T([[-141.3,320],[-152.5,322.4],[-151.5,311.8],[-138.7,311.5]]),38.6],[T([[-124.6,311.2],[-113.1,310.9],[-113.1,320],[-121.9,319.3]]),37.4]]){k.solid(r,20,y);loose(GRASS,LEAVES,()=>k.lid(grow(r,-.4),y+.04));k.parapet(r,y-.02,{thick:.5,breast:.5,high:.52,merlon:9,gap:.02,loops:false});for(const f of facesOf(r))if(f.long>7&&!within(SOUTH,...f.at(f.long/2,1)))front(f,28,y,[[0,y-3.4,.8]],{merlon:false,every:4.4})}
    R.rampart([[-133.6,312,35.4],[-131.8,322,33.6],[-126,336,30.4]].map(p),ground,{thick:.6});R.rampart([[-126.4,312,35.4],[-124.4,322,34],[-118,335,31.4]].map(p),ground,{thick:.6})
  })

  /* ---- Works before the main wall ---- */
  k.using(story(['Ravelin','Ravelin'],['This many-sided work covers the curtain wall. Its rooms open to a court of squared stone, and grass grows on its vaults.','Dieses vielseitige Werk deckt die Kurtine. Seine Räume öffnen sich zu einem Hof aus behauenem Stein, auf den Gewölben wächst Gras.']),()=>{
    work(RAVELIN,66,84.4,{rows:[[0,80.8,.9],[1,77,6]],grass:1.7,stone:{rows:[[77.9,1.4],[81,1.3]],every:6.6}})
    R.rampart([[-19,-98,79.4],[-9,-76,79.2],[-3,-58,78.2],[4,-40,78],[12,-20,78],[17,-10,78],[19,8,77.8],[30,14,77.8],[46,18,78],[54,22,78.2]].map(p),ground,{thick:.7})
  })
  k.using(story(['Left Counterguard','Linke Kontergarde'],['A wall of earth and stone, 120 metres long, takes the first fire from the plateau in the north. Its vaults are hidden under the grass.','Ein 120 Meter langer Wall aus Erde und Stein fängt das erste Feuer vom Plateau im Norden ab. Unter dem Gras liegen Gewölbe.']),()=>{
    work(LEFT,64,84.6,{rows:[[0,80.6,1],[1,77,7]],grass:2.2});const f=wall([5.6,-73.4],[-13.2,-119.1]);for(const u of mids(f.long,6.2,1))mouth(f,u,Math.max(74,ground(...f.at(u,2))),1.5,1.9,{back:'#544a40',rim:PALE,t:.35});const g=wall([19.8,-39],[10,-62.9]);for(const u of mids(g.long,6.2,1))mouth(g,u,ground(...g.at(u,2)),1.5,1.9,{back:'#544a40',rim:PALE,t:.35})
    const W=T([[-7.5,-150.6],[.3,-172.1],[3.7,-170.2],[-5.3,-145.3]]);k.solid(W,60,76.6);loose(SAND,PAVING,()=>k.lid(W,76.63));R.rampart([[-37.6,-66.2,73.4],[-27,-94,73.4],[-18.2,-120.9,74.4]].map(p),ground,{thick:1.2,sunk:5})
    const H=T([[58.9,-86.7],[65.2,-87.2],[65.4,-81.8],[55.7,-70.7],[51.4,-71.6],[49.5,-76.2]]);k.solid(H,70,79.6);loose('#8b7a6a',PAVING,()=>k.solid(grow(H,.2),79.6,79.9))
  })
  k.using(story(['Right Counterguard','Rechte Kontergarde'],['Its light front looks onto the inner ditch, its dark one onto the main ditch. Small gardens lie between the mounds on the roof.','Ihre helle Front blickt auf den inneren Graben, ihre dunkle auf den Hauptgraben. Zwischen den Erdwällen auf dem Dach liegen kleine Gärten.']),()=>{
    work(RIGHT,54,82.6,{rows:[[0,79,1],[1,75,7]],grass:2.4,base:74,yellow:{rows:[[74.9,1.7],[78.4,1.8]],every:6.4,doors:0}})
    const G=T([[101,92.9],[127.3,71.9],[132,77.9],[105.8,98.9]]);k.solid(G,54,82.4);m.hood(grow(G,-.4),[[0,82.4],[2,84.4]],{ink:GRASS,seams:0,kind:LEAVES});for(const f of facesOf(G))if(f.long>9)front(f,66,82.4,[[0,78,1],[1,72.6,6]],{merlon:false})
  })
  k.using(story(['Fuchs bastion and rock gate','Bastion Fuchs und Felsentor'],['Low walls and guard houses on the slope watched the road that winds up from the valley.','Niedrige Mauern und Wachen am Hang beobachteten die Straße, die sich aus dem Tal heraufwindet.']),()=>{
    for(const [r,y] of [[[[105.6,99],[110.7,108.1],[102.2,113.6],[95.6,103.5]],77.4],[[[54.3,108.4],[60.8,118.6],[54.3,122.8],[44.2,114.9]],72.4],[[[20.3,110.6],[26.5,108.4],[27.4,120.4],[14.6,122.3],[14.1,118],[20.9,117.3]],70.8]]){const g=T(r);k.solid(g,50,y);loose(GRASS,LEAVES,()=>k.lid(grow(g,-.4),y+.04));k.parapet(g,y-.02,{thick:.5,breast:.4,high:.42,merlon:9,gap:.02,loops:false});for(const f of facesOf(g))if(f.long>7)front(f,y-8,y,[[0,y-3.2,.8]],{merlon:false,every:4.6})}
    R.rampart([[110.7,108.1,72],[99.4,127.4,69.4],[71,121,69.6],[60.8,118.6,71]].map(p),ground,{thick:1.1,sunk:4});R.rampart([[95.6,103.5,74],[71,120,72]].map(p),ground,{thick:1,sunk:3});R.rampart([[27.4,120.4,70.4],[44.2,119,70.4]].map(p),ground,{thick:.9,sunk:3});mouth(wall([14.6,122.3],[27.4,120.4]),3,Math.max(62,ground(...p([16,124]))),1.9,2.2,{t:.5})
  })
  k.using(story(['Long Line and Tower','Lange Linie und Turm'],['The way in from the plateau leads through the field gate beside the horseshoe tower. A wall with a covered walk ties it to the counterguard.','Der Weg vom Plateau herein führt durch das Feldtor neben dem hufeisenförmigen Turm. Eine Mauer mit gedecktem Gang verbindet ihn mit der Kontergarde.']),()=>{
    work(LONG,50,82,{rows:[[0,78,1],[1,74,7]],grass:.9,base:72,stone:{every:6.4,rows:[[73.3,1.7],[77.1,1.6]]}});loose('#6d7f88',SLATE,()=>k.solid(T([[182.7,-3.1],[186.9,3.5],[209.7,-11.1],[205.4,-17.6]]),82,83.6))
    work(TOWER,50,80.6,{rows:[[0,76.8,1],[1,72.4,5]],grass:1.6,stone:{every:5.4,rows:[[69.6,1.7],[73.2,1.7],[76.4,1.5]].slice(0,3),doors:0}})
    // The field gate and the ditch before the long line.
    const n=[[150.5,-9.5],[182,-29.5],[199,-38.6]],F=T([[182,-29.6],[180.4,-35.6],[197.9,-44.2],[200,-37.6]]);bank(n,62,79.8,3.2);k.solid(F,62,81);loose(GRASS,LEAVES,()=>k.lid(F,81.04));const f=wall([197.9,-44.2],[180.4,-35.6]),u=f.long*.42;block(f,0,f.long,70,80.4,.02);loose(GATE,PLAIN,()=>{for(const o of [-1,1])for(let i=0;i<5;i++)block(f,u+o*3-.9,u+o*3+.9,74+i,74.9+i,i%2?.5:.4);block(f,u-4.2,u+4.2,79.4,80,.75);block(f,u-4,u+4,79,79.4,.5)});mouth(f,u,Math.min(75.6,ground(...f.at(u,2.5))),2,2.2,{t:.6,out:.3})
    const c=wall([152.6,-4.4],[164,8.9]);k.solid(turned([c.at(0),c.at(c.long),c.at(c.long,-3),c.at(0,-3)]),62,80.4);mouth(c,c.long*.5,72,2.4,1.6,{rim:PALE,t:.8})
  })
  k.using(story(['Main ditch','Hauptgraben'],['The dry ditch is up to seven metres deep. Its outer wall kept attackers from climbing down unseen.','Der trockene Graben ist bis zu sieben Meter tief. Seine äußere Mauer verhinderte, dass Angreifer unbemerkt hinabsteigen konnten.']),()=>{
    bank([[108,-3],[150,12],[168,21]],66,79.2,5.5);mouth(wall([150,12],[168,21]),9,72.4,2.5,1.7,{rim:PALE,t:.8});bank([[95.4,-61.6],[102.4,-52],[104,-10],[108,-3]],66,79.4,4.5);bank([[49.4,-77],[53,-70.6],[76,-65.4],[95.4,-61.6]],67,79,4.5);bank([[8.4,-172],[17,-149],[33.4,-112],[49.4,-77]],67,79.4,4.5)
  })

  /* ---- Rhine side ---- */
  k.using(story(['Terrace battery','Terrassenbatterie'],['Two light blocks step down the slope towards the Rhine. Guns here covered the river and the mouth of the Moselle.','Zwei helle Blöcke treten zum Rhein hin den Hang hinab. Geschütze deckten hier den Strom und die Moselmündung.']),()=>{
    for(const [r,low,y] of [[[[-73.8,-9.5],[-68.3,-22.9],[-54.8,-17.6],[-60,-4.1]],62,86.6],[[[-96.3,-18.3],[-91,-31.8],[-68.4,-23],[-73.8,-9.5]],44,69.4]]){const g=T(r);k.using({ink:'#dccfba',kind:PLASTER},()=>k.solid(g,low,y));loose(GRAVEL,EARTH,()=>k.lid(grow(g,-.4),y+.04));k.parapet(g,y-.02,{thick:.4,breast:.35,high:.37,merlon:9,gap:.02,loops:false});for(const f of facesOf(g)){loose('#b98d7c',PLAIN,()=>{block(f,-.1,f.long+.1,y-1.1,y-.8,.3);for(const u of [.02,f.long-.72])block(f,u,u+.7,low,y-1.1,.08)});for(const v of [y-3.9,y-7.7])dress(f,[[v,mids(f.long,3.3,1),pane(1.05,1.9,'#b98d7c',{bars:[2,3,'#e8e2d4']})]])}}
    const g=T([[-85.4,-14],[-82.4,-21.7],[-76.8,-19.4],[-79.8,-11.8]]);k.using({ink:'#dccfba',kind:PLASTER},()=>k.solid(g,69,72));loose('#7f8a90',SLATE,()=>k.solid(grow(g,.2),72,72.25))
  })
  k.using(story(['John’s Tower','Johannisturm'],['The round tower stands alone on the wooded slope below the terrace, with a ring of small arches under its broken top.','Der runde Turm steht allein am bewaldeten Hang unter der Terrasse, mit einem Kranz kleiner Bögen unter der beschädigten Krone.']),()=>{
    const c=p([-146.4,-48.2]),r=arc(...c,6.4,0,360,24);k.solid(r,-6,26);B.row&&facesOf(r).forEach(f=>B.row(f,0,f.long,27,{every:.84,out:.5,ink:STONE}));const o=arc(...c,6.9,0,360,24);k.solid(o,26.9,29);loose(GRASS,LEAVES,()=>k.lid(grow(o,-.8),29.05));k.parapet(o,28.98,{thick:.8,breast:.8,high:1.4,merlon:2.4,gap:1.1,loops:false});for(const [i,y] of [[17,19],[19,11],[14,22],[21,22]])dress(facesOf(r)[i],[[y,[.8],pane(.6,1.1)]])
  })
  k.using(story(['Walls above the Rhine','Mauern über dem Rhein'],['Long walls hold the two courts on the edge of the cliff, 118 metres above the river.','Lange Mauern halten die beiden Höfe an der Kante des Felsens, 118 Meter über dem Strom.']),()=>{
    R.rampart([[-63.4,-5.4,76],[-75,-4.4,76],[-80.6,10,76],[-83.6,27,76],[-91.6,40,76],[-103,52,76],[-104.6,72,76],[-106,90,76],[-109.8,108,76],[-114,128,76],[-120.4,139,74.8],[-128,156,72.9],[-135,175,72],[-145,201,72],[-151.9,219.9,72]].map(p),ground,{thick:1.1,sunk:5})
    R.rampart([[-93,-17,66],[-103.6,-4,65.6],[-106,6,65.4],[-102,28,66],[-100.4,50,68]].map(p),ground,{thick:1.1,sunk:5});R.rampart([[-152,178,61.4],[-162.6,194,61.4],[-168,208,61.2],[-165.6,222,61.4],[-156.6,233.8,64.6]].map(p),ground,{thick:1.2,sunk:6});R.rampart([[-151.4,150,50.6],[-161.6,149,46.4],[-169,186,47.2],[-163,189,50]].map(p),ground,{thick:1,sunk:4})
  })
}
const CASTLE=T([[-175,-190],[10,-190],[110,-95],[245,-60],[245,20],[140,125],[-30,130],[-100,250],[-105,330],[-175,330]])
export const castle=inValley(town,{river:-38.1},{
  id:'ehrenbreitstein',name:['Ehrenbreitstein Fortress','Festung Ehrenbreitstein'],place:['Germany','Deutschland'],spot:[7.61519,50.36437],zero:100,survey:250,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#cfc4ae',PLASTER],trim:'#b7a88f',roof:['#545a61',SLATE],chimneys:false,finial:0,without:CASTLE},
  level:[[T([[5,-176],[11,-172],[20,-150],[36,-113],[52,-79],[54,-73],[77,-68],[97,-64],[105,-53],[107,-11],[110,-4],[151,10],[167,19],[174,30],[160,43.5],[79,14],[73,3],[89,9],[84,-41],[40,-51],[36,-43],[-6,-143],[3,-170]]),72.6],[T([[-116.6,136.4],[-111,138.4],[-102.6,138.8],[-95,136],[-89.6,131.4],[-87.6,126],[-74,134],[-134,226],[-149,219],[-142.6,200],[-131,172],[-124,152]]),71]],
  clear:(x,z)=>{const [a,b]=[x+35,z+70];return within(CASTLE,x,z)&&!(a>108&&a<175&&b<-8)&&!(a<-112&&b<150)&&!(a>25&&b>128)},mini:{view:[[0,70,0],215,24,560],foot:20},reach:300,farthest:1800,
  soil:{uGrass:'#5f7040',uDry:'#7b7d50',uSoil:'#8d7d68',uRock:'#85766b',uTree:'#46592f',uPath:'#beb3a0',uWater:'#56685f'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>{draw(k,ground)}),
  about:['Outlines, heights of walls and roofs and the ground come from the official survey of today and its aerial picture. Fronts, arches, gates, loopholes and parapets are drawn by hand after photographs from the air, from the Rhine and from the courts. Where no photograph shows an outer wall, its rows of loopholes follow the walls beside it. The tents, stages and railings of today, the cable car, the lift and the rooms inside are not shown.','Umrisse, Höhen von Mauern und Dächern sowie das Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Fronten, Bögen, Tore, Schießscharten und Brüstungen sind von Hand nach Fotografien aus der Luft, vom Rhein und aus den Höfen gezeichnet. Wo keine Fotografie eine Außenmauer zeigt, folgen die Reihen der Scharten den Mauern daneben. Zelte, Bühnen und Geländer von heute, die Seilbahn, der Aufzug und die Räume im Inneren fehlen.'],
  stages:[[2025,['Today','Heute'],['The Prussian fortress built between 1817 and 1828 above the mouth of the Moselle.','Die preußische Festung, 1817 bis 1828 über der Mündung der Mosel erbaut.']]],
  home:[p([-10,40]).toSpliced(1,0,72),232,24,420],
  sights:[[['From the Rhine','Vom Rhein'],[-115,60,30],262,4,330],[['Upper court','Oberer Schlosshof'],[-45,79,-10],250,9,80],[['Red gate in the curtain wall','Rotes Tor der Kurtine'],[-36,79,-29],45,5,38],[['Ravelin and ditches','Ravelin und Gräben'],[20,80,-80],20,34,190],[['Field gate and tower','Feldtor und Turm'],[155,77,-108],335,14,75],[['Southern section','Südlicher Abschnitt'],[-166,42,238],170,10,90],[['The whole fortress from the south-west','Die ganze Festung von Südwesten'],[-20,65,10],215,40,520]],
  story:[['A nobleman named Ehrenbrecht built the first castle here in the late tenth century, and soon after 1018 it came to the archbishops of Trier. They enlarged it for seven centuries into a baroque fortress. French troops besieged it four times between 1794 and 1799, took it by hunger and blew it up in 1801.','Ein Adliger namens Ehrenbrecht baute hier im späten 10. Jahrhundert die erste Burg, bald nach 1018 kam sie an die Erzbischöfe von Trier. Sieben Jahrhunderte lang bauten diese sie zur barocken Festung aus. Französische Truppen belagerten sie zwischen 1794 und 1799 viermal, nahmen sie durch Hunger und sprengten sie 1801.'],
    ['In 1815 Koblenz became Prussian, and the king had a new fortress built under General von Aster until 1828, for 80 guns and 2,000 men. After the First World War the Treaty of Versailles demanded its destruction, but it was spared for its value. In the Second World War about 10,000 people of Koblenz sheltered from bombs in its tunnels. Since 1970 the castle administration of the state has looked after it.','1815 wurde Koblenz preußisch, und der König ließ unter General von Aster bis 1828 eine neue Festung für 80 Geschütze und 2000 Mann bauen. Nach dem Ersten Weltkrieg verlangte der Vertrag von Versailles ihre Zerstörung, doch wegen ihres Wertes blieb sie stehen. Im Zweiten Weltkrieg fanden rund 10.000 Koblenzer in ihren Stollen Schutz vor Bomben. Seit 1970 betreut sie die Schlösserverwaltung des Landes.']],
  sources:[['Burgenwelt: Festung Ehrenbreitstein','https://www.burgenwelt.org/deutschland/ehrenbreitstein/burgenwelt-ehrenbreitstein-deutschland.pdf']]
})
