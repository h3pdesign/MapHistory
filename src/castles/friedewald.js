import {pave,surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,leaves,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {between,chance,ruins} from './ruin.js'
import {arc,ASHLAR,DARK,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,within,WOOD} from './kit.js'

// Drawn by hand: outlines and heights of the ruin after the surface model and the 3D buildings of Hesse, to about half a metre, windows after
// photographs in which the camera was solved. Heights are metres over 380 above the sea: the water lies at 5.87, the court at 8.3.
const STONE='#b9a394',PINK='#bfa595',GREY='#b3a396',TRIM='#c4b6a5',DARKER='#8f7d70',OAK='#4b352b',RAIL='#8794a0',GRASS='#6b7544',TILE='#c2633f',SLATES='#59606a',WATERY=5.87,COURT=8.3
/** The moat's edge with the height of the land behind its wall. */
const EDGE=[[-34.6,-13,7.6],[-30,-20.3,7.8],[-21,-24.6,7.4],[-10,-28.4,7.1],[0,-32,6.9],[9,-35.8,6.7],[17,-39,6.6],[24,-40.2,6.6],[29.5,-39.2,6.7],[36,-35,6.8],[41,-28,6.9],[43,-20,7],[44,-5,7.2],[47,5,7.5],[51,16,7.8],[53,22,8],[51,29.5,8.2],[45.5,33.6,8.1],[37,36.5,8.1],[29.5,39.6,8.2],[25,42.4,8.3],[14,46.4,8.3],[1,49.2,8.2],[-8.6,48.6,7.8],[-17.6,37.4,7.7],[-21,37.6,7.7],[-26,32,7.7],[-26.4,14,7.2],[-34.4,8.4,7.4],[-35,-3,7.5]]
const MOAT=EDGE.map(([x,z])=>[x,z]),bank=between(EDGE),reach=(x,z)=>Math.min(...MOAT.map(([a,b],i)=>{const [c,d]=MOAT[(i+1)%MOAT.length],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));return Math.hypot(x-a-t*u,z-b-t*v)}))
const land=(x,z,natural)=>within(MOAT,x,z)?4.4:Math.hypot(x-9,z-5)<75&&reach(x,z)<2.4?Math.min(natural,5):natural
const BIG=[-11.4,-1.7],NE=[21,-18],SE=[31.6,17],SW=[4.4,28.9]
/** Greens and ways the way the aerial picture shows them. */
const YARD=[[-35,9],[-39,2],[-44,3],[-52,8],[-64,16],[-76,24],[-70,34],[-60,46],[-50,58],[-46,57],[-21,41],[-21,38],[-27,32],[-28,14]]

function more(k,ground,p,data){
  // The survey sees algae as land and lays the pond over the castle: water, reeds and trees near it are set by hand.
  data.around.areas=data.around.areas.filter(a=>a[0]!==1);pave(data,YARD)
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:TILE}),h=carpenter(k,{stone:STONE,trim:TRIM,roof:TILE,beam:'#332b28',dark:SLATES,bar:'#f1efe8'}),s=scrollwork(k,m,ground,{wall:STONE,trim:TRIM,tile:TILE,slate:SLATES}),r=ruins(k,ground),t={k,p,m,h,s,r,ground,...tools(k,m)}
  moat(t);island(t);dicker(t);gate(t);palace(t);oldPalace(t);towers(t);walls(t);bridge(t);yard(t);k.using({loose:true},()=>{stables(t);church(t)});fountain(t);garden(t)
}

function tools(k,m){
  const {loose,block}=m,item=(name,text,draw)=>k.using({item:{name,text}},draw)
  /** An iron railing along a path of [x, z, y]. */
  const iron=(path,high=1,every=.32,ink=RAIL)=>loose(ink,IRON,()=>path.slice(1).forEach((b,i)=>{const a=path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every)),q=(t,y)=>[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t+y,a[1]+(b[1]-a[1])*t]
    for(const y of [.12,high])k.beam(q(0,y),q(1,y),.05,.05);for(let j=0;j<n;j++)k.beam(q(j/n,0),q(j/n,high),.03,.03)}))
  /** A railing of dark beams. */
  const wood=(path,high=1.05,every=1.9)=>loose(OAK,WOOD,()=>path.slice(1).forEach((b,i)=>{const a=path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every)),q=(t,y)=>[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t+y,a[1]+(b[1]-a[1])*t]
    for(const y of [.42,.74,high])k.beam(q(0,y),q(1,y),.09,.14);for(let j=0;j<=n;j++)k.beam(q(j/n,-.15),q(j/n,high+.04),.13,.13)}))
  /** Stone frame of an opening that goes through a wall: jambs, lintel, sill and upright bars. */
  const frame=(f,c,y,w,h,{bars=[],rim=.2,out=.05,deep=-.35,sill=true}={})=>loose(TRIM,PLAIN,()=>{for(const q of [-1,1])block(f,c+q*(w+rim)/2-rim/2,c+q*(w+rim)/2+rim/2,y,y+h,out);block(f,c-w/2-rim,c+w/2+rim,y+h,y+h+rim*1.1,out);if(sill)block(f,c-w/2-rim,c+w/2+rim,y-.2,y,out+.04);for(const b of bars)block(f,c+b-.09,c+b+.09,y,y+h,-.2,deep-.15)})
  /** Rough stones along the top of a round wall. */
  const crumbs=(x,z,q,y,n,{w=.75,h=.3,ink=GREY,skip}={})=>loose(ink,RUBBLE,()=>{for(let i=0;i<n;i++){const a=i/n*6.2832;if(skip?.(i/n*360))continue;const c=x+Math.sin(a)*q,d=z-Math.cos(a)*q,g=6.2832/n*q*.46,e=[Math.cos(a),Math.sin(a)],o=[Math.sin(a),-Math.cos(a)],u=w/2,v=y(i/n*360)
    k.solid([[-1,-1],[1,-1],[1,1],[-1,1]].map(([b,j])=>[c+e[0]*g*b+o[0]*u*j,d+e[1]*g*b+o[1]*u*j]),v-.3,v+h*(.35+.4*Math.abs(chance(i,n))),{under:false})}})
  const up=(ink,kind,...q)=>k.using({ink,kind,loose:'roof'},()=>{for(let i=1;i<q.length-1;i++){const [a,b,c]=[q[0],q[i],q[i+1]],n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(n>0?[a,b,c]:[a,c,b])}})
  const tuft=(x,z,y,h,inks,n=5)=>{for(let i=0;i<n;i++){const a=i*2.4+x,d=.12+.3*((i*7+3)%5)/5,c=[x+Math.cos(a)*d,z+Math.sin(a)*d],l=h*(.7+.3*Math.abs(chance(x,i))),e=[Math.cos(a*1.7)*.07,Math.sin(a*1.7)*.07],g=[x+Math.cos(a)*d*2,y+l,z+Math.sin(a)*d*2],A=[c[0]-e[0],y,c[1]-e[1]],B=[c[0]+e[0],y,c[1]+e[1]];loose(inks[i%inks.length],LEAVES,()=>{k.polygon([A,B,g]);k.polygon([B,A,g])})}}
  return {loose,block,item,iron,wood,frame,crumbs,up,tuft}
}

function moat({k,r,item,loose,ground,iron,tuft}){
  item(['Moat','Wassergraben'],['A wide moat still surrounds the whole castle. Its water, reeds and stone edge keep attackers at a distance of 15 to 30 metres from the walls.','Ein breiter Graben umgibt noch heute die ganze Burg. Wasser, Schilf und die gemauerte Kante halten Angreifer 15 bis 30 Meter von den Mauern fern.'],()=>{
    k.water(MOAT,WATERY)
    const out=grow(MOAT,.7);k.using({ink:GREY,kind:RUBBLE,loose:true},()=>r.wall(out,(x,z)=>bank(x,z)+.22,{inner:[MOAT],foot:4,rag:.1,step:2.2}))
    // The strip behind the wall: grass, a gravel path in the north, the paved court in the west.
    const n=MOAT.length,rows=[.65,1.7,2.9,4.1,5.3].map((d,e)=>grow(MOAT,d).map(q=>[q[0],e?Math.max(ground(...q)+.07,bank(...q)*(1-e/4)+ground(...q)*e/4):bank(...q),q[1]]))
    for(let i=0;i<n;i++){const j=(i+1)%n,b=rows[4],x=(b[i][0]+b[j][0])/2,z=(b[i][2]+b[j][2])/2,west=x<-25&&z<38,north=z<-27,m=Math.max(1,Math.round(Math.hypot(b[i][0]-b[j][0],b[i][2]-b[j][2])/2.2)),at=(e,t)=>{const p=rows[e][i].map((v,c)=>v+(rows[e][j][c]-v)*t);return e?[p[0],Math.max(p[1],ground(p[0],p[2])+.07),p[2]]:p}
      k.using({ink:west?'#a39a8c':north?'#b0a78f':GRASS,kind:west?PAVING:PLASTER,loose:true},()=>{for(let e=0;e<4;e++)for(let s=0;s<m;s++){const q=[at(e,s/m),at(e,(s+1)/m),at(e+1,(s+1)/m),at(e+1,s/m)];k.polygon([q[0],q[1],q[2]]);k.polygon([q[0],q[2],q[3]])}})}
    const from=[[-20.8,38.2],[-26.2,32],[-26.6,14.2],[-34.2,9.4]];iron(from.map(q=>[...q,bank(...q)+.2]),1,.3);iron([[-34.8,5.4],[-35.3,-3],[-34.9,-12.8],[-30.3,-20.5]].map(q=>[...q,bank(...q)+.2]),1,.3)
  })
  // Reeds where the aerial picture and the photographs show them.
  const INKS=['#8c8b4c','#74803d','#a39662'],bed=(ring,n,h=1.5)=>{const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);for(let i=0,got=0;got<n&&i<n*6;i++){const x=Math.min(...xs)+(Math.max(...xs)-Math.min(...xs))*k.roll(),z=Math.min(...zs)+(Math.max(...zs)-Math.min(...zs))*k.roll();if(!within(ring,x,z))continue;got++;tuft(x,z,WATERY-.1,h*(.7+.5*k.roll()),INKS,6)}}
  bed([[8.5,32.5],[17,29.4],[25,25.6],[31,25],[38,21],[39.5,16],[41,17],[39,25],[30,30],[17,35.5],[9,37.5]],150);bed([[-2.5,27],[-3,31],[1,36.5],[8,37.5],[8,34.5],[2,35]],50);bed([[33.5,8],[31,-2],[28,-9],[30,-9.5],[33,-2],[36,9]],55);bed([[28.5,-20],[27.5,-26],[21,-27.5],[15,-25],[15.5,-26.8],[21,-29.4],[29.5,-27],[30.6,-19]],45);bed([[-24,16],[-21,30],[-15,37],[-10,45],[-6,48],[-12,46],[-20,37],[-26,31],[-26,15]],110);bed([[-34,-12],[-34,2],[-31,5],[-31,-10]],50);bed([[-29,-20],[-22,-23.6],[-21,-21],[-28,-17]],35)
  bed([[-9,12],[-3.5,22],[-5.5,22],[-11,13]],40,.9);bed([[-6,-9.2],[13.5,-17.6],[13,-18.8],[-6.4,-10.6]],45,.8)
  loose('#6f8a4a',LEAVES,()=>{for(const [x,z,q] of [[38,11,1.1],[41,17,.9],[45,26,.9],[-4,-31,.8],[-17,-13,.7],[36,-28,.8]])for(let i=0;i<9;i++){const a=i*2.4,d=q*Math.sqrt(i/9)*1.6;k.solid(arc(x+Math.cos(a)*d,z+Math.sin(a)*d,.34,0,360,8),WATERY-.02,WATERY+.03,{under:false})}})
  for(const [x,z] of [[-12,24.5],[-2.5,-27.8],[45.5,20.5]])loose('#dfe9ea',WATER,()=>{k.cone(x,z,.05,.16,WATERY,WATERY+1.1,6);for(let i=0;i<14;i++){const a=i/14*6.2832,q=j=>[x+Math.cos(a)*j*1.6,WATERY+1.1+j*1.1-j*j*2.2,z+Math.sin(a)*j*1.6];k.beam(q(0),q(.45),.05,.05);k.beam(q(.45),q(1),.05,.05)}})
}

function island({k,loose}){
  const round=([x,z],q,a,b)=>arc(x,z,q,a,b,Math.max(3,Math.round(Math.abs(b-a)/22)))
  // The bank of grass on which the walls stand.
  const ring=[...round(BIG,7.7,200,375),[-4.4,-8.2],[14.4,-16.9],...round(NE,7.2,285,480),[28.2,-8],[33.4,10.4],...round(SE,5.7,45,195),[24.6,23.8],[16.4,27.8],[10.6,30.2],...round(SW,6.3,105,290),[-2,21.6],[-6.2,12.8]]
  loose(GRASS,PLASTER,()=>k.solid(ring,4.2,6.5,{out:1.9,under:false}))
  loose(GRASS,PLASTER,()=>{k.solid([[-19,5],[-19.4,9.6],[-13,10.9],[-8.4,12.6],[-5.6,11.6],[-9,4]],4.6,7.4,{out:1.8,under:false});k.solid([[-33.4,4.6],[-28.4,5],[-28.2,11.4],[-32.6,8.6]],4.4,6.9,{out:1.4,under:false})})
  // The court with its cobbles, the hollow before the brewhouse tower and the lawn in the ruined palace.
  const top=['#a39a89',PAVING],c=[[-1.7,3],[4.4,1.6],[12.2,-1.5],[15.3,-3],[22,17],[27.6,17.6],[8,27],[8.4,23.4],[7.4,20.9],[3.6,20.4],[1.2,20.2],[-2.8,10],[-4.4,6.4]]
  k.using({ink:GREY,kind:RUBBLE},()=>{k.solid(c,4.4,COURT,{top,under:false});k.solid([[1,20],[3.6,20.3],[7.5,20.8],[8.5,23.4],[8.1,27],[3.4,26.2]],4.4,7.2,{top:['#8f8878',PAVING],under:false});k.solid([[-9.6,3.8],[-1.6,2.6],[-1.4,6.4],[-8.4,7.4]],4.4,7.62,{top,under:false})
    k.solid([[-5.6,-4.6],[16.4,-14.2],[21,-12],[24.2,-7.6],[15,-3.2],[4.4,1.2],[-2,2.4],[-5,1]],4.4,7.85,{top:[GRASS,PLASTER],under:false})})
}

function dicker({k,m,item,loose,iron,crumbs}){
  const [x,z]=BIG,R=5.95
  item(['Thick Tower','Dicker Turm'],['The strongest of the four gun towers, with walls up to 3.5 metres thick. Its wide slits let small cannon fire along the walls and across the moat. It once carried a tall roof; today it is a lookout.','Der stärkste der vier Geschütztürme mit bis zu 3,5 Meter dicken Mauern. Aus den breiten Scharten schossen kleine Kanonen die Mauern entlang und über den Graben. Einst trug er ein hohes Dach, heute ist er Aussichtsturm.'],()=>{
    const low=[[337,7,.9],[286,7,.9],[238,6.95,.8]],mid=[[357,10.5,.85],[288,10.5,.9],[222,10.6,.6],[318,8.9,.25]],high=[[323,14.7,.9],[254,14.6,.75],[16,14.7,.8],[78,14.9,.8]]
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(arc(x,z,R,0,360,44).slice(0,44),4.4,17.85,{out:.22,openings:[...[...low,...mid,...high].map(([a,y,w])=>[a,y,'rect',w,.38,.9,'dark']),[190,14.6,'rect',.75,.85,.8,'dark'],[66,11.9,'rect',.75,2,.6,'dark']]})
      const c=arc(x,z,6.36,0,360,44).slice(0,44);k.solid(c,17.8,18.5,{top:['#9b968c',PAVING],openings:[]});k.band(c,0,k.lengthOf(c),-.62,.03,18.45,18.95)})
    const ring=arc(x,z,R,0,360,44).slice(0,44);loose(DARKER,ASHLAR,()=>k.corbels(ring,17.05,{out:.42,every:.86,high:.78,wide:.36}))
    // Water spouts on double brackets.
    for(const a of [306,20,95,200,250]){const q=a/57.2958,d=[Math.sin(q),-Math.cos(q)],e=(s,y)=>[x+d[0]*s,y,z+d[1]*s];loose(DARKER,ASHLAR,()=>{k.beam(e(5.9,17.35),e(6.7,17.35),.34,.5);k.beam(e(6.1,18),e(7.35,17.95),.4,.3)})}
    iron([...arc(x,z,5.95,0,360,40)].map(q=>[...q,18.95]),1.05,.3);crumbs(x,z,6.05,()=>18.9,46,{w:.6,h:.12,ink:'#9f968a'})
    // Hatch and stairs in the platform, the flag of Hesse.
    loose('#8d8980',PLASTER,()=>{k.solid(arc(x,z,.95,20,380,4).slice(0,4),18.45,18.9)});loose('#4d5154',GLASS,()=>k.solid(arc(x,z,.7,20,380,4).slice(0,4),18.9,19,{under:false}))
    const f=F([x-.3,z+3.4],[x+2.3,z+1.7]);loose('#8d8980',PLASTER,()=>k.solid([f.at(0,.7),f.at(f.long,.7),f.at(f.long,-.7),f.at(0,-.7)],18.45,18.72));loose('#2a2724',DARK,()=>k.solid([f.at(.2,.5),f.at(f.long-.2,.5),f.at(f.long-.2,-.5),f.at(.2,-.5)],18.7,18.74,{under:false}));iron([f.at(0,.7),f.at(f.long,.7),f.at(f.long,-.7),f.at(0,-.7)].map(q=>[...q,18.7]),1,.26)
    m.flag(x+1.4,18.5,z-1.2,6.6,['#c9242f','#f3f1ea'],75)
  })
}

function gate({k,m,r,item,loose,block,frame,iron}){
  item(['Gatehouse','Torhaus'],['The bridge ends at a round-arched gate with a pointed door for people on foot beside it. From the box above the arch defenders could throw stones. The panel shows the arms of the Landgraves of Hesse.','Die Brücke endet vor einem runden Tor mit einer spitzbogigen Pforte für Fußgänger daneben. Aus dem Erker über dem Bogen konnten Verteidiger Steine werfen. Die Tafel zeigt das Wappen der Landgrafen von Hessen.'],()=>{
    const f=F([-10.25,4.4],[-7.95,10.35]),low=f.part(0,f.long,-.34),curve=o=>[[-7.95,10.35],[-7.6,10.95],[-7,11.3],[-6.3,11.4],[-5.4,11.15],[-4.3,10.75]].map(([x,z],i,a)=>{const c=[-6.4,9.9],l=Math.hypot(x-c[0],z-c[1]);return [x-(x-c[0])/l*o,z-(z-c[1])/l*o]})
    const gz=1.45,A=low.at(0),out=curve(.34)
    k.using({ink:GREY,kind:ASHLAR},()=>{
      // Lower wall with gate, small door and a walled-up window, then the storey that stands out on corbels.
      r.wall([A,...out,[-4.7,9.8],[-6.4,10.1],low.at(5.4,-.95),low.at(0,-.95)],10.95,{rag:0,step:4,foot:4.6,windows:[[...low.at(gz),7.6,2.2,2.72,'round'],[...low.at(3.62),7.62,.6,2,'pointed','dark',.6],[...low.at(5.5),8.35,.72,.95,'rect','wall',.35],[out[3][0],out[3][1],8.4,.5,.7,'rect','dark',.6]]})
      r.wall([f.at(0),...curve(0),[-4.7,9.7],[-6.4,10],f.at(5.4,-.95),f.at(0,-.95)],[[-10,4.6,14.1],[-8.4,9.4,13.85],[-6.6,11.2,13.75],[-5,11,12.6],[-4.4,10.6,11.6]],{rag:.18,step:1,foot:10.9,windows:[[...f.at(4.55),11.35,.8,.95,'rect'],[-6.3,11.35,11.4,.8,.9,'rect'],[...f.at(1.25),12.2,.62,.5,'rect']]})
    })
    loose(DARKER,ASHLAR,()=>{for(let u=2.75;u<f.long+.1;u+=.62){block(f,u-.14,u+.14,10.62,10.95,-.02,-.4);block(f,u-.14,u+.14,10.38,10.65,-.16,-.4)}const c=curve(0);for(let i=1;i<c.length;i++){const g=F(c[i-1],c[i]),n=Math.max(1,Math.round(g.long/.62));for(let j=0;j<n;j++){const u=(j+.5)*g.long/n;block(g,u-.14,u+.14,10.62,10.95,-.02,-.4);block(g,u-.14,u+.14,10.38,10.65,-.16,-.4)}}})
    // The throwing box on three brackets.
    loose(GREY,ASHLAR,()=>{for(const u of [.55,1.3,2.05]){block(f,u-.17,u+.17,10.62,11.12,.4,-.3);block(f,u-.17,u+.17,10.35,10.65,.12,-.3)}for(const [a,b,y0,y1] of [[.3,.95,11.1,12.95],[1.57,2.3,11.1,12.95],[.95,1.57,11.1,12.2],[.95,1.57,12.7,12.95]])block(f,a,b,y0,y1,.5);block(f,.22,2.38,12.95,13.25,.58)})
    loose(TRIM,PLAIN,()=>{m.arch(low,gz,7.6,9.22,1.1,.3,.08,14);block(low,.08,2.85,10.42,10.6,.1);block(low,2.68,2.85,7.6,10.42,.08)});frame(low,3.62,7.62,.6,2.02,{rim:.22,sill:false})
    loose('#2b241f',WOOD,()=>k.polygon([[3.33,7.62],[3.91,7.62],[3.91,9.2],[3.62,9.62],[3.33,9.2]].map(([u,y])=>spot(low,u,-.08,y))))
    // Arms of Hesse: helmet with two horns, shield and leaves.
    loose('#94776a',PLAIN,()=>block(f,2.62,3.62,11.5,13.2,.03));loose('#8a6e62',PLAIN,()=>{for(const [a,b,y0,y1] of [[2.5,2.63,11.42,13.3],[3.61,3.74,11.42,13.3],[2.5,3.74,11.36,11.5],[2.5,3.74,13.2,13.32]])block(f,a,b,y0,y1,.12)
      const c=3.12,poly=(o,...q)=>k.polygon(q.map(([u,y])=>spot(f,c+u,o,y))),bow=(w,o,...q)=>q.slice(1).forEach((b,i)=>k.beam(spot(f,c+q[i][0],o,q[i][1]),spot(f,c+b[0],o,b[1]),w,.1))
      poly(.1,[-.29,12.17],[-.29,11.85],[-.2,11.66],[0,11.58],[.2,11.66],[.29,11.85],[.29,12.17],[0,12.1]);poly(.17,[-.17,12.42],[-.17,12.3],[0,12.14],[.17,12.3],[.17,12.42],[0,12.52]);bow(.05,.2,[-.17,12.36],[0,12.3],[.17,12.36])
      for(const q of [-1,1]){bow(.09,.12,[q*.05,12.5],[q*.17,12.62],[q*.18,12.76],[q*.09,12.92],[q*.06,13.02],[q*.13,13.14]);bow(.06,.08,[q*.17,12.35],[q*.31,12.28],[q*.38,12.1],[q*.35,11.9],[q*.4,11.72]);for(let i=0;i<8;i++){const y=11.72+i*.18,u=i<4?.41:.41-(i-3)*.035;poly(.07,...[[q*(u-.05),y],[q*(u+.04),y+.03],[q*(u+.01),y+.13],[q*(u-.07),y+.1]].slice()[q>0?'slice':'reverse']())}}})
    // One leaf of the gate stands open, the passage lies under a terrace.
    loose(OAK,WOOD,()=>{const g=F(low.at(.42,-.3),low.at(1.3,-1.1));block(g,0,g.long,7.62,9.9,.06,-.04)})
    k.using({ink:STONE,kind:RUBBLE},()=>{
      k.solid([[-9.5,5.2],[-7.2,2.6],[-5.2,.8],[-2,2.8],[-1.45,5.8],[-8.6,7.15]],10.75,12.02,{top:['#a39c90',PAVING]})
      r.line([-8.5,7.35],[-1.6,6.15],.8,10.8,{rag:0,step:3,foot:4.6});r.line([-1.95,2.7],[-1.25,6.5],.75,10.85,{rag:0,step:4,foot:4.6,windows:[[-1.65,4.55,7.7,2.5,2.9,'round']]})
      r.line([-3.75,7.3],[-3.05,9.9],.7,[[-3.7,7.4,11.9],[-3.3,8.8,10.2],[-3,10,9.2]],{rag:.5,step:.7,foot:4.6,windows:[[-3.4,8.4,8.35,.8,1.5,'rect']]})
      k.solid([[-8,7.6],[-3.6,6.9],[-3.1,9.8],[-6.4,10.2],[-7.2,9.6]],4.6,7.9,{top:['#8f8878',PAVING],under:false})
    })
    iron([[-7.7,7,12],[-1.5,5.9,12],[-1.95,2.9,12]],1,.3)
  })
}

function palace({k,r,item,loose,block,frame,wood}){
  item(['New Palace','Neuer Palas'],['The residence of the Landgraves, renewed about 1570 with large windows, a portal and a hall. French cannon set it on fire in 1762. Its walls have stood open to the sky ever since.','Der Wohnbau der Landgrafen, um 1570 mit großen Fenstern, Portal und Saal erneuert. 1762 schossen ihn französische Kanonen in Brand. Seitdem stehen seine Mauern unter freiem Himmel.'],()=>{
    // North wall over the moat, seen from outside: u from the north-east tower.
    const f=F([16.1,-15],[-6.2,-4.95]),L=f.long,W=(u,...o)=>[...f.at(u),...o],T=.95,on=(x,z)=>(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1]
    k.using({ink:PINK,kind:RUBBLE},()=>{
      r.wall([f.at(0),f.at(L),f.at(L,-T),f.at(0,-T)],(x,z)=>{const u=on(x,z);return u<19.6?12.75+.25*Math.sin(u*.8):u<20.4?14.3:Math.min(15.4,14.6+(u-20.4)*.45)},{rag:.12,step:1.7,foot:4.4,windows:[W(8,8.7,1.8,2.15),W(12.5,8.7,1.8,2.15),W(16.4,9.55,.5,.7),W(18.5,9.65,.8,.36),W(20,8.7,1.25,2.15),...[3.2,6.5,10.6,14.2,19.9].map(u=>W(u,6.95,.75,.32,'rect','dark',.7))]})
      // Piers under the walkway.
      for(const u of [4.6,9.9,14.4,18])k.solid([f.at(u-.65,-T+.05),f.at(u+.65,-T+.05),f.at(u+.65,-T-.8),f.at(u-.65,-T-.8)],7,11.35)
    })
    frame(f,8,8.7,1.8,2.15,{bars:[0]});frame(f,12.5,8.7,1.8,2.15,{bars:[0]});frame(f,20,8.7,1.25,2.15);loose(TRIM,PLAIN,()=>block(f,.2,19.4,11.55,11.75,.12))
    loose('#8f5846',RUBBLE,()=>{block(f,21.6,22.7,12.5,14,.06);for(const u of [21.7,22.6])block(f,u-.14,u+.14,11.95,12.35,.35)});loose(DARKER,PLAIN,()=>block(f,21.4,22.9,12.32,12.5,.4))
    // The wooden walkway on the inside.
    const deck=(a,b,o0,o1,g=f)=>loose('#7a6350',WOOD,()=>{const n=Math.round(Math.abs(b-a)/.3);for(let i=0;i<n;i++){const u=a+(b-a)*(i+.5)/n;k.beam(spot(g,u,o0,11.76),spot(g,u,o1,11.76),.26,.07)}for(const o of [o0-.1,o1+.12])k.beam(spot(g,a,o,11.6),spot(g,b,o,11.6),.16,.24)})
    deck(1.2,L-1.6,-T,-T-1.25);loose(OAK,WOOD,()=>{for(let u=2.2;u<L-2;u+=2.4)k.beam(spot(f,u,-T,10.7),spot(f,u,-T-1.05,11.5),.16,.18)});wood([[...f.at(1.2,-T-1.2),11.75],[...f.at(L-3.2,-T-1.2),11.75]],1,2)
    // Front to the court in three slight bends.
    const Q=[[-2,2.7],[4.4,1.2],[12.2,-1.9],[15.1,-3.4]],g=[0,1,2].map(i=>F(Q[i],Q[i+1])),top=x=>x<12.1?14.75+(x+2)*.055:13.9-(x-12.2)*.1,back=[[-2.2,1.8],[4.15,.33],[11.8,-2.72],[14.7,-4.2]]
    k.using({ink:PINK,kind:RUBBLE},()=>r.wall([...Q,...[...back].reverse()],x=>top(x),{rag:.12,step:.8,foot:4.4,windows:[[...g[0].at(3.28),12.75,2.7,1.7,'segment'],[...g[1].at(2.4),12.75,1.8,1.75],[...g[1].at(6.15),12.8,1.8,1.75],[...g[0].at(1.75),9,.75,1.65],[...g[0].at(4.5),8.32,1.25,2.05],[...g[1].at(2.4),8.85,2.45,2.2],[...g[1].at(6.25),8.34,1.95,2.8,'segment']]}))
    frame(g[0],3.28,12.75,2.7,1.36,{bars:[-.45,.45],rim:.16});frame(g[1],2.4,12.75,1.8,1.75,{bars:[0],rim:.16});frame(g[1],6.15,12.8,1.8,1.75,{bars:[0],rim:.16});frame(g[0],1.75,9,.75,1.65,{rim:.18});frame(g[1],2.4,8.85,2.45,2.2,{bars:[0]});frame(g[1],6.25,8.34,1.95,2.45,{sill:false,rim:.16})
    loose(TRIM,PLAIN,()=>{for(const [q,a,b] of [[g[0],.6,6.6],[g[1],0,5.2],[g[1],7.4,8.4]]){block(q,a,b,11.6,11.72,.08);block(q,a,b,11.72,11.84,.16)}
      // Portal of the Renaissance: half columns, beam and a broken pediment with a ball.
      const q=g[0],c=4.5;for(const e of [-1,1]){const [x,z]=q.at(c+e*.82,.1);k.solid(arc(x,z,.26,0,360,8),8.3,8.85);k.cone(x,z,.17,.14,8.85,10.35,10);k.solid(arc(x,z,.23,0,360,8),10.33,10.5);k.beam(spot(q,c+e*1.15,.14,10.92),spot(q,c+e*.28,.14,11.42),.34,.14);block(q,c+e*.62-.02,c+e*.62+.02,8.3,10.4,.03)}
      block(q,c-1.1,c+1.1,10.5,10.72,.24);block(q,c-1.2,c+1.2,10.72,10.88,.36);const [x,z]=q.at(c,.16);k.cone(x,z,.1,.2,10.88,11.05,8);k.cone(x,z,.2,.2,11.05,11.2,8);k.cone(x,z,.2,.04,11.2,11.4,8)})
    // Cross walls at both ends.
    k.using({ink:PINK,kind:RUBBLE},()=>{
      r.line([22.5,-12.8],[24.3,-7.3],.8,[[22.6,-12.4,12.1],[24.1,-7.9,11.5]],{rag:.2,step:.8,foot:4.4,windows:[[23.4,-10,8.3,1.9,2.75]]})
      r.line([-5.3,-5.3],[-4.9,1.9],.9,[[-5.2,-5,15],[-5,-2,13.9],[-4.9,1.6,14.3]],{rag:.35,step:.8,foot:4.4,windows:[[-5,-1.4,7.95,1.35,2.2,'segment','dark',.8],[-5.1,-3.4,8,.7,1.3,'rect','dark',.6],[-5,.6,12,1,1.75,'segment'],[-5.1,-1.3,11.9,.7,1.9,'rect']]})
    })
    const e=F([24.7,-7.3],[22.9,-12.8]);frame(e,2.84,8.3,1.9,2.75,{bars:[0],rim:.18})
    const w=F([-4.45,1.4],[-4.75,-4.6]);deck(.2,6,1.7,.05,w);wood([[...w.at(.2,1.65),11.75],[...w.at(4.4,1.65),11.75]],1,1.5);loose(OAK,WOOD,()=>{for(const u of [.6,2.2,3.8,5.2])k.beam(spot(w,u,.05,10.5),spot(w,u,1.5,11.5),.16,.18)})
    // Old stones on the lawn.
    loose(GREY,ASHLAR,()=>{k.cone(9.5,-7,.42,.36,7.8,8.45,8);for(const [x,z] of [[20,-10.6],[18,-10.2]])k.beam([x-.8,8.02,z+.3],[x+.8,8.02,z-.3],.36,.34)});table(k,loose,6.6,-3.4,7.85,67)
  })
}
/** One of the stone tables. */
function table(k,loose,x,z,y,turn){const a=turn/57.2958,d=[Math.sin(a),-Math.cos(a)],q=(u,v)=>[x+d[0]*u-d[1]*v,z+d[1]*u+d[0]*v],b=(u,v,y0,y1)=>k.solid([q(-u,-v),q(u,-v),q(u,v),q(-u,v)],y0,y1);loose(TRIM,ASHLAR,()=>{b(.3,.22,y-.1,y+.68);b(.75,.45,y+.68,y+.84)})}

function oldPalace({k,m,item,loose,block,up,iron}){
  const A=[15.1,-3.4],B=[24.1,-7.4],C=[30.4,13.3],D=[21.8,16.9],E=11.75
  item(['Old Palace','Alter Palas'],['The oldest residential building of the fortress, built in 1484. Only its ground floor is old; the tiled roof was put on in modern times. Pointed doors lead to its rooms.','Der älteste Wohnbau der Festung von 1484. Nur sein Erdgeschoss ist alt, das Ziegeldach kam in neuerer Zeit dazu. Spitzbogige Türen führen in seine Räume.'],()=>{
    const w=F(A,D),e=F(C,B),s=F(D,C),n=F(B,A),L=e.long
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid([A,B,C,D],4.4,E,{openings:[[w.at(3.8),9.6,'rect',2.4,1.85,1.2,'dark'],[w.at(8.5),8.85,'pointed',1.05,1.95,.35,'door'],[w.at(12.6),9.1,'pointed',1,2.2,.35,'door'],[w.at(16),10.5,'rect',.6,.9,.5,'dark'],
      ...[5.3,8.6,11.4,14].map(u=>[e.at(L-u),10.2,'rect',1.05,1.2,.5,'dark']),[e.at(L-7.6),6.65,'round',.65,1.05,.8,'dark'],...[16.4,19].map(u=>[e.at(L-u),8.5,'rect',.6,.28,.6,'dark'])]}))
    loose(TRIM,PLAIN,()=>{for(const u of [5.3,8.6,11.4,14]){const c=L-u;for(const q of [-1,1])block(e,c+q*.64-.11,c+q*.64+.11,10.1,11.5,.04);block(e,c-.75,c+.75,10.02,10.2,.07);block(e,c-.75,c+.75,11.4,11.58,.04)}m.arch(w,8.5,8.85,9.9,.53,.22,.05,8,0,62);block(w,7.75,7.97,8.4,9.95,.05);block(w,9.03,9.25,8.4,9.95,.05);block(w,11.88,12.1,8.4,10.4,.05);block(w,13.1,13.32,8.4,10.4,.05);block(w,2.5,5.1,11.45,11.62,.05);block(w,2.5,5.1,9.42,9.6,.08);block(w,15.55,16.45,10.34,10.5,.06)})
    // Shutters, railing in the wide opening, steps to the higher door.
    loose(OAK,WOOD,()=>{for(const [a,b] of [[1.35,2.5],[5.1,6.25]]){block(w,a,b,9.5,11.5,.1);block(w,a+.05,b-.05,9.8,9.95,.15);block(w,a+.05,b-.05,11,11.15,.15)}for(let u=2.7;u<5;u+=.2)block(w,u-.03,u+.03,9.6,10.4,-.15,-.2);block(w,2.6,5,10.4,10.5,-.12,-.24)})
    loose(GREY,ASHLAR,()=>{for(let i=0;i<4;i++)block(w,11.8-i*.02,13.4+i*.02,8.2,9.1-i*.2,.75+i*.32);block(w,7.9,9.1,8.2,8.85,.5);block(w,7.9,9.1,8.2,8.58,.85)});for(const u of [11.75,13.45])iron([[...w.at(u,.1),9.1],[...w.at(u,.75),9.1],[...w.at(u,1.75),8.5]],.95,.4,'#4f565c')
    // Roof of clay tiles over the skewed plan.
    const R=[19.6,16.1,-5.4],V=[26.15,16.1,15.35],o=.42,mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),pt=(f,u,y=E-.32)=>spot(f,u,o,y),r0=mix(R,V,-.016),r1=mix(R,V,1.016)
    up(TILE,TILES,pt(w,-.3),pt(w,w.long+.3),r1,r0);up(TILE,TILES,pt(e,-.3),pt(e,e.long+.3),r0,r1);loose('#a54f35',TILES,()=>k.beam([r0[0],16.14,r0[2]],[r1[0],16.14,r1[2]],.3,.16))
    k.using({ink:PINK,kind:RUBBLE},()=>front(k,n,[[0,E-.05],[n.long,E-.05],[n.long/2,16]],[[n.at(n.long*.5),12.6,'rect',.6,1.3,.4,'dark']]))
    k.using({ink:'#5a4336',kind:WOOD},()=>front(k,s,[[0,E-.05],[s.long,E-.05],[s.long/2,15.98]]));loose('#4a372d',WOOD,()=>{const c=s.long/2;for(let u=.12;u<s.long;u+=.24)block(s,u-.035,u+.035,E-.05,E+(1-Math.abs(u-c)/c)*4.2,.05);for(const q of [0,s.long])k.beam(spot(s,q,.1,E-.12),spot(s,c,.1,16.02),.1,.3);block(s,-.1,s.long+.1,E-.16,E+.04,.09)})
    for(const f of [w,e])loose('#8f979b',IRON,()=>k.beam(spot(f,-.3,o+.05,E-.38),spot(f,f.long+.3,o+.05,E-.38),.15,.13));loose('#8f979b',IRON,()=>{const [x,z]=w.at(16.7,.14);k.cone(x,z,.06,.06,8.3,11.3,6);k.beam([x,11.25,z],spot(w,16.7,o,E-.42),.1,.1)})
    for(let i=0;i<22;i++)loose(i%2?'#4d6236':'#5b7040',LEAVES,()=>leaves(k,e,L-.4-.95*Math.abs(chance(i,1)),6.3+4.2*Math.abs(chance(i,3)),i))
    // The wooden outside stair to the platform of the prison tower.
    const a=[...s.at(1.8,1),8.35],b=[...s.at(6.9,1),12.05],G=t=>[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,a[1]+(b[1]-a[1])*t],nx=s.n;loose(OAK,WOOD,()=>{for(const q of [-.5,.5])k.beam([G(0)[0]+nx[0]*q,G(0)[1],G(0)[2]+nx[1]*q],[G(1)[0]+nx[0]*q,G(1)[1],G(1)[2]+nx[1]*q],.1,.3);for(let i=1;i<20;i++){const g=G(i/20);k.beam([g[0]-nx[0]*.5,g[1]+.1,g[2]-nx[1]*.5],[g[0]+nx[0]*.5,g[1]+.1,g[2]+nx[1]*.5],.28,.06)}for(const y of [.55,1.05])k.beam([a[0]+nx[0]*.5,a[2]+y,a[1]+nx[1]*.5],[b[0]+nx[0]*.5,b[2]+y,b[1]+nx[1]*.5],.09,.14);for(let i=0;i<=4;i++){const g=G(i/4),x=g[0]+nx[0]*.5,z=g[2]+nx[1]*.5;k.beam([x,g[1]-.1,z],[x,g[1]+1.1,z],.12,.12)}})
  })
}

function towers({k,m,r,item,loose,block,iron,crumbs}){
  const slots=(list,w=.72)=>list.map(([a,y,q=w])=>[a,y,'rect',q,.36,.8,'dark'])
  item(['North-east tower','Nordostturm'],['The second large gun tower, broken since the fire of 1762. Its walls hold the remains of a room with a fireplace, a window niche and the foot of a bay.','Der zweite große Geschützturm, seit dem Brand von 1762 eine Ruine. In seinen Mauern stecken Reste eines Raumes mit Kamin, eine Fensternische und der Fuß eines Erkers.'],()=>{
    const [x,z]=NE,hole=arc(x,z,2.6,0,360,20),TOP=[[0,14.1],[25,13.3],[55,13.5],[95,14.1],[130,13.5],[165,12.9],[198,12.6],[206,12.05],[238,12.05],[246,14.8],[255,15.6],[285,15.4],[298,14.2],[308,15.7],[322,15.6],[332,13.7],[360,14.1]]
    const high=a=>{const i=TOP.findIndex(q=>q[0]>=a),[p,q]=[TOP[Math.max(0,i-1)],TOP[Math.max(0,i)]];return q[0]===p[0]?q[1]:p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0])},at=(u,v)=>(Math.atan2(u-x,z-v)*57.2958+360)%360
    k.using({ink:PINK,kind:RUBBLE},()=>{
      k.solid(arc(x,z,5.8,0,360,40).slice(0,40),4.4,11.9,{out:.2,holes:[hole.slice(0,20)],top:['#988c80',PAVING],openings:slots([[62,6.75],[298,6.75],[345,6.8],[118,8.8,.4]])});k.solid(arc(x,z,2.62,0,360,20).slice(0,20),4.4,10.9,{top:['#8a8175',PAVING],under:false})
      r.wall(arc(x,z,5.8,0,360,36).slice(0,36),(u,v)=>high(at(u,v)),{inner:[arc(x,z,4.55,0,360,24).slice(0,24)],foot:11.8,rag:.4,step:.7,windows:[95,15,60].map(a=>[x+Math.sin(a/57.2958)*5.8,z-Math.cos(a/57.2958)*5.8,12.45,.62,.36,'rect','dark',.7])})
      // What is left of the inner wall with its window arch.
      r.line([19.7,-15.8],[22.3,-11.7],1,[[19.8,-15.6,14.4],[20.6,-14.4,15.7],[21.4,-13.2,15.7],[22.2,-12,14.9]],{rag:.3,step:.5,foot:7,windows:[[20.95,-13.8,12.3,1.25,2.4,'segment']]})
      k.solid([[17,-15.2],[18.6,-15.7],[18.1,-13.3],[16.9,-13.9]],7,12.6)
    })
    loose(GREY,ASHLAR,()=>{k.box({x,z,ux:1,uz:0},.7,.6,10.85,11.55);k.box({x,z,ux:1,uz:0},.55,.5,11.55,12.1)
      const q=(a,s)=>[x+Math.sin(a/57.2958)*s,z-Math.cos(a/57.2958)*s];for(const [w,y0,y1,s] of [[.45,12.7,13.1,6.05],[.62,13.1,13.5,6.25],[.8,13.5,15.6,6.35]]){const a=w*9;k.solid([q(315-a,5.5),q(315-a,s),q(315,s+.12),q(315+a,s),q(315+a,5.5)],y0,y1)}})
    // Fireplace, walled up with bricks.
    const f=side(x,z,-4.4,115,1.8);loose(TRIM,PLAIN,()=>{for(const u of [.2,1.45])block(f,u,u+.18,11.9,13.15,.22);block(f,.05,1.78,13.15,13.4,.32);block(f,0,1.83,11.88,12,.35)});loose('#a4644f',RUBBLE,()=>block(f,.38,1.45,11.9,13.15,.1))
    crumbs(x,z,2.85,()=>11.9,26,{w:.5,h:.16});crumbs(x,z,5.2,a=>high(a)-.12,34,{w:1.05,h:.34,ink:PINK})
  })
  item(['Prison tower','Gefängnisturm'],['The south-eastern tower of 1482. Prisoners lay in its lower room; today a wooden stair leads to its flat top.','Der südöstliche Turm von 1482. In seinem unteren Raum lagen Gefangene, heute führt eine Holztreppe auf seine flache Plattform.'],()=>{
    const [x,z]=SE;k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(arc(x,z,3.8,0,360,34).slice(0,34),4.4,12.05,{out:.14,top:['#a39c90',PAVING],openings:[[222,10.7,'round',.28,.75,.7,'dark'],...slots([[150,7.3,.6],[95,7.4,.6],[60,9.6,.4]])]})})
    iron(arc(x,z,3.5,-52,262,30).map(q=>[...q,12.05]),1.05,.26);crumbs(x,z,3.72,()=>12.02,34,{w:.35,h:.14})
  })
  item(['Brewhouse tower','Brauhausturm'],['The south-western tower of 1482 stood beside the castle’s kitchen and brewery. It is hollow today. Doors on three levels open to the court.','Der südwestliche Turm von 1482 stand neben Küche und Brauhaus der Burg. Er ist heute hohl. Auf drei Ebenen öffnen sich Türen zum Hof.'],()=>{
    const [x,z]=SW,flat=[[12,2.7]],H=arc(x,z,1.9,0,360,18).slice(0,18),f=side(x,z,Math.sqrt(3.78**2-1.35**2),12,2.7)
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(drum(x,z,3.78,flat,34),4.4,14.35,{holes:[H],top:[GREY,PAVING],openings:[...slots([[244,12.95],[170,13],[112,13],[286,13],[176,10.5,.5],[126,10.6,.6],[304,10.6],[237,7.25],[172,7.2],[300,7.25],[120,7.4,.6]]),[f.at(1.35),7.25,'pointed',1,2.15,.7,'dark'],[f.at(1.35),10,'round',.75,1.7,.7,'dark'],[f.at(1.35),12.3,'pointed',.7,1.4,.7,'dark']]});k.solid(arc(x,z,1.92,0,360,18).slice(0,18),4.4,9.9,{under:false})})
    loose(TRIM,PLAIN,()=>{m.arch(f,1.35,7.25,8.55,.55,.2,.05,8,0,60);block(f,.68,.85,7.25,8.6,.05);block(f,1.85,2.02,7.25,8.6,.05)})
    // Rest of a privy on small brackets with iron bars.
    const g=side(x,z,3.76,214,1.2);loose(DARKER,ASHLAR,()=>{for(const u of [.2,.6,1])block(g,u-.09,u+.09,10.2,10.55,.4)});loose('#3b3734',IRON,()=>{for(const u of [.1,.35,.6,.85,1.1])block(g,u-.02,u+.02,10.3,10.95,.44,.4);k.beam(spot(g,0,.42,10.75),spot(g,1.2,.42,10.75),.05,.05)})
    crumbs(x,z,3.2,()=>14.35,26,{w:1,h:.34})
  })
}

function walls({k,r,item,crumbs}){
  void crumbs
  item(['Curtain wall','Ringmauer'],['Hans Jakob von Ettlingen joined the four towers with straight walls from 1476. Each stretch lies in the line of fire of two towers.','Hans Jakob von Ettlingen verband ab 1476 die vier Türme mit geraden Mauern. Jedes Stück liegt im Schussfeld von zwei Türmen.'],()=>k.using({ink:STONE,kind:ASHLAR},()=>{
    r.wall([[-4.4,10.5],[-2.6,10],[.9,19.3],[3.2,24.9],[2.2,26.2],[1.5,25],[-.7,20.1]],[[-3.4,10.4,9.3],[-2,14,9],[0,20,8.95],[2.4,25.4,9.8]],{rag:.16,step:1,foot:4.4,windows:[[-3.4,12.9,7.5,.75,.45,'rect','dark',.7],[-1.6,17.6,7.4,.7,.36,'rect','dark',.7]]})
    r.wall([[28.6,19.2],[22.8,22],[14.4,25.4],[7.6,28],[7,26.9],[15.6,23.8],[22.3,20.8],[27.9,18]],[[28.4,18.6,10.6],[27,19.4,9.6],[25.4,20.2,9.05],[16,24.4,8.95],[8,27.4,9.2]],{rag:.2,step:.9,foot:4.4,windows:[[21,22.75,7.3,.45,.35,'rect','dark',.6],[12.6,26.1,7.4,.6,.32,'rect','dark',.6]]})
  }))
}

function bridge({k,item,loose,wood,ground}){
  void ground
  item(['Bridge','Brücke'],['A timber bridge between two banks of earth is the only way in. In August 1762 the castle still had a drawbridge: a non-commissioned officer was killed while lowering it to surrender.','Eine Holzbrücke zwischen zwei Erddämmen ist der einzige Zugang. Im August 1762 gab es noch eine Zugbrücke: Ein Unteroffizier fiel, als er sie zur Übergabe herabließ.'],()=>{
    const P=[[-36.6,8],[-27,8],[-17.4,7.1],[-10.2,5.8]],w=1.35,n=P.map((_,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),e=(i,s)=>[P[i][0]+n[i][0]*s*w,P[i][1]+n[i][1]*s*w]
    for(const i of [0,2])k.using({ink:'#a39a89',kind:PAVING,loose:true},()=>k.solid([e(i,-1),e(i+1,-1),e(i+1,1),e(i,1)],5,7.56,{under:false}))
    loose('#8b7965',WOOD,()=>{const a=P[1],b=P[2],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(l/.24);for(let j=0;j<m;j++){const t=(j+.5)/m,c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],q=s=>[c[0]+n[1][0]*s*1.4,7.52,c[1]+n[1][1]*s*1.4];k.beam(q(-1),q(1),.21,.1)}})
    loose(OAK,WOOD,()=>{const at=(t,s)=>[P[1][0]+(P[2][0]-P[1][0])*t+n[1][0]*s,P[1][1]+(P[2][1]-P[1][1])*t+n[1][1]*s];for(const s of [-1.1,0,1.1])k.beam([...at(0,s).slice(0,1),7.32,at(0,s)[1]],[at(1,s)[0],7.32,at(1,s)[1]],.26,.3);for(const t of [.33,.67]){for(const s of [-1.1,1.1]){const [x,z]=at(t,s);k.beam([x,4.6,z],[x,7.2,z],.3,.3)}const [a,b]=[at(t,-1.4),at(t,1.4)];k.beam([a[0],7.05,a[1]],[b[0],7.05,b[1]],.28,.28)}})
    for(const s of [-1,1])wood([...P.map((_,i)=>[...e(i,s),7.55]).slice(0,s<0?4:4)],1.05,2)
  })
}

function yard({k,p,item,loose,iron}){
  item(['Castle court','Burghof'],['Lines of stone and beds of grass show where buildings of the older castle stood. On a plan of 1630 kitchens, a bakery and the commander’s rooms lie around the court.','Steinreihen und Rasenbeete zeigen, wo Gebäude der älteren Burg standen. Auf einem Plan von 1630 liegen Küchen, eine Bäckerei und die Wohnung des Kommandanten um den Hof.'],()=>{
    const beds=[[[11.4,5.7],[14.9,4.7],[17.4,12],[13.6,13.3]],[[9.1,6.8],[10.6,6.1],[11.8,9],[10.2,9.5]],[[10.5,10.3],[12.2,9.7],[13.1,13.1],[12.1,13.9]],[[1.5,8.4],[2.6,8],[4.7,13.4],[3.6,13.9]],[[3.9,15],[5.2,14.5],[6.4,18.2],[5.6,18.7]],[[-1.8,10.2],[-.1,9.7],[.3,12.2],[1.2,12.4],[1.9,14.7],[.1,15.2]],[[.6,16.2],[2.8,15.5],[3.8,19.4],[2.1,20]]]
    for(const b of beds){loose('#6f8343',PLASTER,()=>k.solid(b,8.2,8.36,{under:false}));loose('#8c8376',RUBBLE,()=>b.forEach((q,i)=>{const e=b[(i+1)%b.length],l=Math.hypot(e[0]-q[0],e[1]-q[1]),n=Math.max(1,Math.round(l/.7));for(let j=0;j<n;j++){const c=t=>[q[0]+(e[0]-q[0])*t,8.36+.05*chance(j,l),q[1]+(e[1]-q[1])*t];k.beam(c(j/n+.01),c((j+.95)/n),.34,.2)}}))}
    loose('#6f8343',PLASTER,()=>k.solid([[16.2,21.9],[22.4,18.4],[27.4,16.6],[27.8,17.7],[22.2,20.6],[16.4,23.2]],8.2,8.35,{under:false}))
    loose(GREY,RUBBLE,()=>{k.beam([-1.1,8.45,5.7],[4.8,8.45,4.2],.45,.5);k.solid([[14.2,-1.6],[15.6,-2.1],[16,-.8],[14.7,-.3]],8.2,8.9)})
    iron([[1.4,20.1,8.3],[3.6,20.3,8.3],[7.5,20.8,8.3],[8.5,23.4,8.3],[8.1,26.4,8.3]],1,.9)
    table(k,loose,5.7,23.3,7.2,20);table(k,loose,18.6,21.2,8.35,70);table(k,loose,13.6,22.6,8.3,68)
    for(const [x,z,a,c] of [[8.6,16,200,'#4b6a86'],[9.4,16.3,190,'#a6483c'],[3.6,5.8,90,'#5d6b4a'],[-22,7.5,90,'#8a6d3f'],[-21.3,8,95,'#4a4f62'],[-48,22,140,'#a1553f'],[-56,29,40,'#46617a'],[-41,14,80,'#6c5a77']])p.person(x,z,a,{coat:c,y:x>-5?COURT:x>-30?7.56:undefined})
    const [x,z]=BIG;p.person(x-3,z+2.5,220,{coat:'#5a7391',y:18.5});p.person(x-3.8,z+1.4,230,{coat:'#b0713f',y:18.5})
  })
  // Trees on the great square and along the moat, by the aerial picture and the surface model.
  for(const [a,b,q] of [[-41.5,9.5,6.5],[-55,19,9],[-30,20.5,7.5],[-24,31.5,11],[-40,46,8.5],[-55,49.5,8],[25,-45.5,11],[27,48,8],[-20,-33,11]])p.tree(a,b,{kind:'round',h:q,ink:'#54703a'})
}

/** The two long stables of the outer ward: f faces the court, W is the depth, e the eaves, t the ridge. */
function stable({k,h,loose,block,up,ground},{f,W,E,T,turret,upper,lower,doors,dorms,arch,gables,portal,stone}){
  const L=f.long,s=(T-E)/(W/2),B=f.at(0,-W),C=f.at(L,-W),g=Math.min(...[0,.5,1].flatMap(t=>[ground(...f.at(L*t,1)),ground(...f.at(L*t,-W-1))]))-1.6,wall=(q,ring,ops)=>k.using({ink:stone,kind:RUBBLE},()=>front(k,q,ring,ops))
  const pane=(q,c,y,w=.85,hh=1.65,o={})=>h.pane(q,c,y,w,hh,{bars:[2,4],...o}),box=(q,ops)=>wall(q,[[0,g],[q.long,g],[q.long,E],[0,E]],ops),y0=7.7
  box(f,[...upper.flatMap(u=>pane(f,u,12)),...lower.flatMap(u=>pane(f,u,8.75)),...doors.flatMap(u=>pane(f,u,y0+.1,1.1,2.5,{back:'door',frame:.2})),[f.at(arch),y0-.05,'round',2.7,3.4,1.6,'dark']])
  loose(TRIM,PLAIN,()=>{h.arch(f,arch,y0,y0+2,1.35,.36,.1,14);for(const q of [-1,1])block(f,arch+q*1.55-.3,arch+q*1.55+.3,y0+1.85,y0+2.05,.18)})
  const b=F(C,B);box(b,upper.map(u=>L-u).flatMap(u=>pane(b,u,12)).concat(lower.map(u=>L-u).flatMap(u=>pane(b,u,8.75))))
  // Gables with a small hip at the top.
  const hip=1.5,w2=hip/s,ends=[F(B,f.at(0)),F(f.at(L),C)]
  ends.forEach((q,i)=>{const c=W/2,ring=[[0,E],[W,E],[c+w2,T-hip],[c-w2,T-hip]],o=gables[i];box(q,o.low.flatMap(u=>pane(q,u,8.6)).concat(o.up.flatMap(u=>pane(q,u,12))))
    const ops=o.top.flatMap(([u,y,n=1])=>pane(q,u,y,.8,o.frame?1.05:1.3,{n,gap:.1}));k.using(o.frame?{ink:'#ece8dd',kind:PLASTER}:{ink:stone,kind:RUBBLE},()=>front(k,q,ring,ops))
    if(o.frame){h.truss(q,E+.05,[[0,E+.1],[c-w2,T-hip],[c+w2,T-hip],[W,E+.1]],[E+.05,E+2.75],{step:1.18,ink:'#332b28',w:.2,free:o.top.map(([u,y,n=1])=>[u-n*.5,u+n*.5,y-.05,y+1.1])});h.beams(q,c-2.4,c+2.4,E+.1,E+2.7,[c-2.4,c,c+2.4],{struts:{0:1,1:-1},rails:[],ink:'#332b28'})}
    else loose(TRIM,PLAIN,()=>block(q,0,W,E-.12,E+.08,.12))})
  // Roof with its hips; the lower edge flattens a little.
  const P=(u,o,y)=>spot(f,u,o,y),over=.42,A=-.35,Z=L+.35,m=-W/2
  for(const o of [0,1]){const S=v=>o?-W-v:v,lo=E-.12,q=v=>o?-W+v:-v;up(TILE,TILES,P(A,S(over),lo),P(Z,S(over),lo),P(Z,q(1),E+s+.01),P(A,q(1),E+s+.01));up(TILE,TILES,P(A,q(.9),E+.9*s),P(Z,q(.9),E+.9*s),P(Z,q(W/2-w2),T-hip),P(L-1.4,m,T),P(1.4,m,T),P(A,q(W/2-w2),T-hip));loose('#8d8f8d',IRON,()=>k.beam(P(A,S(over+.06),lo-.05),P(Z,S(over+.06),lo-.05),.16,.13))}
  for(const [u,v] of [[A-.12,1.4],[Z+.12,L-1.4]]){const q=[P(u,m+w2+.15,T-hip-.1),P(u,m-w2-.15,T-hip-.1),P(v,m,T+.02)];up(TILE,TILES,...q)}
  loose('#a54f35',TILES,()=>k.beam(P(1.3,m,T+.04),P(L-1.3,m,T+.04),.3,.16))
  // Shed dormers with slated cheeks and two lights each.
  const dormer=(u,o)=>{const q=o?F(C,B):f,c=o?L-u:u,y=E+.75,i=.75/s,hh=1.35,w=1.15,lie=.42,d=hh/(s-lie),v=(a,b,z)=>spot(q,c+a,-i-b,z);loose(SLATES,SLATE,()=>{k.polygon([v(-w,0,y),v(w,0,y),v(w,0,y+hh),v(-w,0,y+hh)]);k.polygon([v(w,0,y),v(w,d,y+hh+lie*d),v(w,0,y+hh)]);k.polygon([v(-w,0,y),v(-w,0,y+hh),v(-w,d,y+hh+lie*d)])});const r=q.part(0,L,-i);for(const a of [-.52,.52]){loose('#f1efe8',PLAIN,()=>block(r,c+a-.45,c+a+.45,y+.12,y+1.22,.05,0));loose('#49535b',GLASS,()=>{for(const [p0,p1] of [[-.38,-.03],[.03,.38]])for(const [t0,t1] of [[.19,.65],[.69,1.15]])block(r,c+a+p0,c+a+p1,y+t0,y+t1,.07,.04)})}
    up(TILE,TILES,v(-w-.18,-.35,y+hh-.1),v(w+.18,-.35,y+hh-.1),v(w+.3,d+.1,y+hh+lie*d+.06),v(-w-.3,d+.1,y+hh+lie*d+.06))};for(const u of dorms){dormer(u,0);dormer(u,1)}
  // Stair turret at the corner under a bell of slate.
  const [x,z]=turret,R=2.35,eight=arc(x,z,R,22.5,382.5,8).slice(0,8),face=a=>side(x,z,R*Math.cos(Math.PI/8),a,1.7)
  k.using({ink:stone,kind:RUBBLE},()=>k.solid(eight,g,E+.1,{openings:portal.windows.flatMap(([a,y])=>pane(face(a),.85,y,.75,1.35))}));loose(TRIM,PLAIN,()=>k.solid(arc(x,z,R+.16,22.5,382.5,8).slice(0,8),E-.15,E+.12))
  const bell=[[2.72,E+.02],[2.55,E+.4],[2.5,E+1],[2.3,E+1.7],[1.9,E+2.4],[1.3,E+3.05],[.75,E+3.6],[.38,E+4.2],[.16,E+4.9],[.05,E+5.6]];k.using({ink:SLATES,kind:SLATE,loose:'roof'},()=>{for(let j=1;j<bell.length;j++){const [a,b]=[bell[j-1],bell[j]].map(([q,y])=>arc(x,z,q,22.5,382.5,8).slice(0,8).map(c=>[c[0],y,c[1]]));for(let i=0;i<8;i++){const n=(i+1)%8;k.quad(a[n],a[i],b[i],b[n])}}})
  {const q=face(portal.at),c=.85;loose(OAK,WOOD,()=>{block(q,c-.5,c+.5,y0,y0+1.7,.04);k.solid(arc(...q.at(c,-.05),.5,0,360,12),y0+1.6,y0+1.75)});loose(OAK,WOOD,()=>k.polygon(Array.from({length:9},(_,i)=>spot(q,c+Math.cos(i/8*Math.PI)*.5,.045,y0+1.7+Math.sin(i/8*Math.PI)*.5))));loose(TRIM,PLAIN,()=>{h.arch(q,c,y0,y0+1.7,.5,.2,.09,10);for(const e of [-1,1])block(q,c+e*.88-.12,c+e*.88+.12,y0,y0+2.45,.16);block(q,c-1.1,c+1.1,y0+2.45,y0+2.7,.28);for(const e of [-1,1])k.beam(spot(q,c+e*1.15,.14,y0+2.78),spot(q,c,.14,y0+3.4),.3,.14);k.polygon([spot(q,c-1.05,.08,y0+2.7),spot(q,c+1.05,.08,y0+2.7),spot(q,c,.08,y0+3.35)])})}
}
function stables(t){
  const {item,s}=t
  item(['Bailiff’s House','Vogthaus'],['The long house on the north side of the outer ward, which was laid out from about 1580. A half-timbered gable looks towards the castle. Meetings are held here today.','Das lange Haus auf der Nordseite der Vorburg, die ab etwa 1580 entstand. Ein Fachwerkgiebel blickt zur Burg. Heute dient es für Tagungen.'],()=>{
    const f=F([-90.1,26.8],[-39.1,-5.6]);stable(t,{f,W:11.3,E:14.75,T:20.9,stone:'#c0ae97',turret:[-45.5,-1.5],arch:48.2,upper:[4,7,10.4,14,17.6,21.2,24.8,28.4,32,35.6,39.2,42.8,46.6,50,56.6,58.8],lower:[4,7.6,14,17.6,24.8,28.4,35.6,42.8,45.6,56.6,58.8],doors:[11,21.4,32,39.4],dorms:[11.7,18.3,24.7,33.9,40,45.9],
      gables:[{low:[3,8],up:[3,8],top:[[5.6,16]]},{low:[2.8],up:[2.8,8],top:[[3.6,15.35,2],[7.7,15.35,2],[3.9,16.6],[7.4,16.6]],frame:true}],portal:{at:202.5,windows:[[157.5,8.6],[202.5,12.4]]}})
    // Scrolls and points on the western gable.
    const q=F([-96.2,17.4],[-90.1,26.8]);s.tiers(q,5.6,[[5.5,14.8,16.6],[3.9,16.6,18.6],[2.2,18.6,20.4]],{ink:'#c0ae97',trim:TRIM,peak:1.1})
  })
  item(['Stables','Marstall'],['Landgrave Wilhelm IV built stables here in 1582 to 1584, and new ones followed under Landgrave Moritz between 1601 and 1609. Today the building holds the local museum.','Landgraf Wilhelm IV. ließ hier 1582 bis 1584 einen Marstall bauen, unter Landgraf Moritz folgte zwischen 1601 und 1609 ein neuer. Heute ist hier das Heimatmuseum.'],()=>{
    const f=F([-16.9,39],[-55.9,65]);stable(t,{f,W:13.3,E:14.8,T:21.4,stone:'#bba693',turret:[-18.8,39.9],arch:7,upper:[5.2,8.3,11.2,14.2,17.3,20.4,23.4,26.5,29.6,32.6,35.7,38.7,41.8,44.8],lower:[10.4,13.4,16.4,22.4,25.4,28.4,34.4,37.4,43.4],doors:[19.4,31.4,40.4],dorms:[7,11.5,16.5,21,25.5,30,34.5,39,43],
      gables:[{low:[2.3,5.4,8.6],up:[2.2,5,6.05,8.8],top:[[4.2,15.5],[9.1,15.5],[6.6,18.1]]},{low:[4,9],up:[4,9],top:[[6.6,17]]}],portal:{at:337.5,windows:[[292.5,12.2],[22.5,8.8]]}})
  })
}

function church({k,item,loose}){
  item(['Village church','Dorfkirche'],['The Protestant church beside the castle with its slated tower.','Die evangelische Kirche neben der Burg mit ihrem verschieferten Turm.'],()=>{
    const [x,z]=[-75.2,-24.2],eight=q=>arc(x,z,q,3,363,8).slice(0,8);k.using({ink:'#e5d5ad',kind:PLASTER},()=>k.solid(eight(4.3),2,14.7,{openings:[[93,6,'round',1,2.2,.4,'pane'],[48,10.2,'round',.9,1.6,.4,'pane'],[138,10.2,'round',.9,1.6,.4,'pane']]}))
    const rings=(ink,kind,list)=>k.using({ink,kind,loose:'roof'},()=>{for(let j=1;j<list.length;j++){const [a,b]=[list[j-1],list[j]].map(([q,y])=>eight(q).map(c=>[c[0],y,c[1]]));for(let i=0;i<8;i++){const n=(i+1)%8;k.quad(a[n],a[i],b[i],b[n])}}})
    rings('#a5543f',TILES,[[4.8,14.5],[3.4,15.7]]);k.using({ink:SLATES,kind:SLATE},()=>k.solid(eight(3.25),14.6,22.3));rings(SLATES,SLATE,[[3.55,22.2],[3.4,22.6],[3.2,23.4],[2.8,24.2],[2.1,24.9],[1.45,25.3]]);rings(SLATES,SLATE,[[1.75,25.2],[1.35,25.7],[.8,26.6],[.4,27.6],[.14,28.6]])
    loose('#c9a24a',IRON,()=>{k.cone(x,z,.05,.2,28.4,28.7,8);k.cone(x,z,.2,.05,28.7,29,8);k.beam([x,28.9,z],[x,30.2,z],.07,.07);k.beam([x-.4,29.6,z],[x+.4,29.6,z],.07,.07)})
    for(const a of [48,93,138,183,3]){const f=side(x,z,3.25*Math.cos(Math.PI/8),a-22.5+22.5,1.6);loose('#e8e6df',PLAIN,()=>{for(const y of [15.9,20.3])block8(k,f,.45,1.15,y,y+1.3)});if(a===93||a===138){loose('#26282a',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>spot(f,.8+Math.cos(i/8*Math.PI)*.62,.07,19+Math.sin(i/8*Math.PI)*.62))));loose('#e9dfc0',PLAIN,()=>{k.beam(spot(f,.8,.1,19),spot(f,.8,.1,19.5),.06,.03);k.beam(spot(f,.8,.1,19),spot(f,1.1,.1,19.1),.06,.03)})}}
  })
}
const block8=(k,f,a,b,y0,y1)=>{for(let y=y0;y<y1;y+=.22){const q=(u,o,h)=>spot(f,u,o,h);k.quad(q(a,.08,y),q(b,.08,y),q(b,.02,y+.16),q(a,.02,y+.16))}}

function fountain({k,item,loose,ground}){
  const [x,z]=[-54,33],y=ground(x,z)-.05,turn=list=>{for(let i=1;i<list.length;i++)k.cone(x,z,list[i-1][0],list[i][0],y+list[i-1][1],y+list[i][1],24,{under:i===1,over:i===list.length-1})}
  item(['Three-basin fountain','Dreischalenbrunnen'],['The sandstone fountain of 1605 on the square of the outer ward. Water runs from bowl to bowl, past a row of small figures.','Der Sandsteinbrunnen von 1605 auf dem Platz der Vorburg. Das Wasser läuft an kleinen Figuren vorbei von Schale zu Schale.'],()=>{
    const G='#8f8068',ring=(q,n=28)=>arc(x,z,q,0,360,n).slice(0,n)
    loose('#b3a58f',ASHLAR,()=>{k.solid(ring(2.35),y-.3,y+.78,{holes:[ring(2.02)]});k.solid(ring(2.45),y+.78,y+.98,{holes:[ring(1.98)]})});k.using({ink:'#5b6156',kind:WATER,loose:true},()=>k.lid(ring(2.02),y+.7))
    loose(G,ASHLAR,()=>{turn([[.75,.2],[.55,.5],[.5,.95],[.95,1.15],[1.08,1.5],[1.08,1.85],[.9,1.87],[.85,1.7]]);turn([[.36,1.7],[.3,2.3],[.38,2.4],[.52,2.6],[.6,2.9],[.48,2.92],[.42,2.8]]);turn([[.22,2.8],[.2,3.5],[.32,3.6],[.32,3.7],[.2,3.75],[.42,4],[.48,4.3],[.38,4.32]])
      for(let i=0;i<8;i++){const a=i/8*6.2832,c=Math.cos(a),d=Math.sin(a);k.cone(x+c*1.02,z+d*1.02,.1,.2,y+1.25,y+1.5,6);k.cone(x+c*1.02,z+d*1.02,.2,.08,y+1.5,y+1.75,6)}
      for(let i=0;i<4;i++){const a=i/4*6.2832+.4,c=x+Math.cos(a)*.3,d=z+Math.sin(a)*.3;k.cone(c,d,.09,.13,y+3,y+3.3,6);k.cone(c,d,.13,.08,y+3.3,y+3.45,6);k.cone(c,d,.09,.05,y+3.45,y+3.65,6)}})
    loose('#dbe6e8',WATER,()=>{for(const [n,r0,y0,y1] of [[4,.6,2.88,1.75],[6,1.08,1.85,.7]])for(let i=0;i<n;i++){const a=i/n*6.2832+.7,c=Math.cos(a),d=Math.sin(a);k.beam([x+c*r0,y+y0,z+d*r0],[x+c*(r0+.16),y+(y0+y1)/2+.2,z+d*(r0+.16)],.05,.03);k.beam([x+c*(r0+.16),y+(y0+y1)/2+.2,z+d*(r0+.16)],[x+c*(r0+.22),y+y1,z+d*(r0+.22)],.05,.03)}})
  })
}

function garden({k,item,loose,ground}){
  item(['Herb garden','Kräutergarten'],['A small modern garden with four hedged beds, laid out after old patterns.','Ein kleiner heutiger Garten mit vier von Hecken gefassten Beeten nach alten Mustern.'],()=>{
    const at=(u,v)=>[-9.4+u*.985+v*.17,-52+u*-.17+v*.985],c=[11.6,5.4],inks=['#8a6f9c','#a9a15a','#7f9a5b','#b3705e']
    for(const [i,[a,b]] of [[0,0],[1,0],[0,1],[1,1]].entries()){const u=a*12.6,v=b*6,box=(u0,u1,v0,v1)=>[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)],y=ground(...at(u+5,v+2.5)),cut=q=>[at(u+(a?q:0),v),at(u+c[0]-(a?0:q),v),at(u+c[0],v+(a?0:q)),at(u+c[0],v+c[1]-(a||!b?0:0)),at(u,v+c[1])]
      const ring=cut(1.6),inner=grow(ring,-.5);loose('#4f6a35',LEAVES,()=>k.solid(ring,y-.4,y+.55,{holes:[inner],under:false}));loose('#77644c',PLASTER,()=>k.solid(inner,y-.4,y+.06,{under:false}))
      loose(inks[i],LEAVES,()=>{for(let e=0;e<40;e++){const g=at(u+.9+(c[0]-1.8)*k.roll(),v+.9+(c[1]-1.8)*k.roll());if(within(inner,...g))k.cone(...g,.34,.1,y+.02,y+.3+.3*k.roll(),6)}});void box}
  })
}

const HOTEL={wall:['#d9d0bf',PLASTER],roof:['#b4603f',TILES]},BARN={wall:['#b7a48f',RUBBLE],windows:{kind:'rect',wide:.9,high:1.4,every:4}}
export const castle=surveyed({
  id:'friedewald',name:['Friedewald Castle','Wasserburg Friedewald'],place:['Germany','Deutschland'],spot:[9.85682,50.88053],zero:380,survey:180,reach:150,park:110,office:'he',more,land,
  clear:(x,z)=>within(MOAT,x,z)||reach(x,z)<2.5&&x<30||Math.hypot(x+54,z-33)<5||x>-30&&x<60&&z>34&&z<49&&Math.hypot(x-27,z-48)<5||[[-41.5,9.5],[-55,19],[-30,20.5],[-24,31.5],[-40,46],[-55,49.5],[25,-45.5],[-20,-33]].some(([a,b])=>Math.hypot(x-a,z-b)<6),
  sun:[222,38],
  look:{loose:true,wall:['#e4ddcf',PLASTER],without:MOAT,chimneys:false,windows:{kind:'rect',wide:1,high:1.35,every:3.2,story:2.9,from:1},parts:[[-70,8,{skip:true}],[-35,55,{skip:true}],[-74.5,-24,{skip:true}],[-85,-19,{wall:['#e5d5ad',PLASTER],windows:{kind:'round',wide:1.3,high:3.4,every:4.4,story:9,from:3}}],[15,78,BARN],[-80,52,HOTEL],[-60,75,HOTEL]]},
  home:[[2,8.5,5],232,24,96],mini:{view:[[4,9,5],225,28,120],foot:3},table:[6,4,50,8],
  about:['Outlines, roofs, heights and ground come from the official 3D survey of Hesse, the court and the banks from its aerial picture. Castle, bailiff’s house and stables are drawn by hand after more than 60 photographs, from which the camera and with it the places of most windows were worked out. The northern sides of the two long houses, the end gables towards the hotel and small breaks in the wall tops are estimates. Some trees on the square are drawn smaller so that the castle can be seen. Houses of the village have windows by rule. The rooms are not shown.','Umrisse, Dächer, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von Hessen, Hof und Ufer aus ihrem Luftbild. Burg, Vogthaus und Marstall sind von Hand nach mehr als 60 Fotografien gezeichnet, aus denen der Standort der Kamera und damit die Lage der meisten Fenster errechnet wurde. Die Rückseiten der beiden langen Häuser, die Giebel zum Hotel und kleine Ausbrüche der Mauerkronen sind geschätzt. Einige Bäume auf dem Platz sind kleiner gezeichnet, damit die Burg zu sehen ist. Die Häuser des Dorfes haben Fenster nach Regeln. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The ruin with its four round towers in the moat, the bailiff’s house and the stables.','Die Ruine mit ihren vier runden Türmen im Wassergraben, das Vogthaus und der Marstall.']]],
  sights:[[['Thick Tower and gate','Dicker Turm und Tor'],[-8,10.5,5],266,10,31],[['Gatehouse','Torhaus'],[-8,10.6,8],262,3,15],[['New Palace','Neuer Palas'],[5,11,-2],160,14,26],[['North side','Nordseite'],[6,10,-9],335,8,48],[['North-east tower','Nordostturm'],[20.5,12,-16],215,30,26],[['Old Palace','Alter Palas'],[21,11,7],250,12,30],[['Moat from the south-east','Graben von Südosten'],[17,9,14],143,15,44],[['Stables and fountain','Marstall und Brunnen'],[-44,10,40],318,18,52],[['From above','Von oben'],[4,8,6],215,48,95]],
  story:[['In the 13th century a small castle here guarded the trade road from Frankfurt to Leipzig. It belonged to the abbey of Hersfeld. Step by step the Landgraves of Hesse took it over, and in the end they owned it alone.','Im 13. Jahrhundert schützte hier eine kleine Burg die Handelsstraße von Frankfurt nach Leipzig. Sie gehörte dem Kloster Hersfeld. Schritt für Schritt übernahmen sie die Landgrafen von Hessen, bis sie ihnen allein gehörte.'],
    ['Landgrave Heinrich III had the old castle pulled down. From 1476 his master builder Hans Jakob von Ettlingen raised a nearly square fortress in the water, with a round tower for cannon at each corner. By 1489 it was finished. It served as a seat of administration and as a hunting lodge.','Landgraf Heinrich III. ließ die alte Burg abreißen. Ab 1476 errichtete sein Baumeister Hans Jakob von Ettlingen eine fast quadratische Festung im Wasser, mit einem runden Turm für Kanonen an jeder Ecke. 1489 war sie fertig. Sie diente als Amtssitz und als Jagdschloss.'],
    ['In 1551 princes met here in secret and planned how to free Landgrave Philip from the emperor’s prison. Later landgraves added a new residential wing, the outer ward with its stables and the fountain of 1605.','1551 trafen sich hier Fürsten im Geheimen und berieten, wie Landgraf Philipp aus der Haft des Kaisers zu befreien sei. Spätere Landgrafen fügten einen neuen Wohnbau, die Vorburg mit ihren Ställen und den Brunnen von 1605 hinzu.'],
    ['In the Seven Years’ War about 60 men under Lieutenant Steigleder held the castle against several thousand French soldiers. In the night of 6 to 7 August 1762 they beat off the attack, but in the morning the guns set the wooden floors on fire and they gave up. General Stainville let them go free and returned the lieutenant’s sword. The castle has been a ruin ever since.','Im Siebenjährigen Krieg verteidigten etwa 60 Mann unter Leutnant Steigleder die Burg gegen mehrere tausend französische Soldaten. In der Nacht vom 6. auf den 7. August 1762 schlugen sie den Angriff ab, doch am Morgen setzten die Geschütze die hölzernen Böden in Brand und sie gaben auf. General Stainville ließ sie frei und gab dem Leutnant seinen Degen zurück. Seitdem ist die Burg eine Ruine.']],
  sources:[['University Library Kassel: Friedewald, moated castle, drawings of Landgrave Moritz (German)','https://www.uni-kassel.de/ub/ueber-uns/projekte/dfg-landgraf-moritz-online-praesentation/die-zeichnungen/orte-in-hessen/friedewald.html'],['GrimmHeimat NordHessen: The battle for Friedewald Castle (German)','https://www.grimmheimat.de/content/download/70653/2801020/version/1/file/2023_Die+Schlacht+um+die+Wasserburg+Friedewald.pdf'],['Burgenwelt: Friedewald (German)','https://www.burgenwelt.org/deutschland/friedew/Burgenwelt-Friedewald-HE-Deutschland.pdf'],['Kassel Marketing: Water castle ruin with hunting lodge Friedewald','https://visit.kassel.de/en/poi/water-castle-ruin-with-hunting-lodge-friedewald']]
})
