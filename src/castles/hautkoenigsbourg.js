import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {caps} from './caps.js'
import {ASHLAR,CLOTH,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,RUBBLE,TILES,within,WOOD} from './kit.js'

// Drawn by hand over the laser survey. x runs east, z south, 0 is the lower yard; the inner court lies 17 m higher, the road 10 m lower.
const W=turned(0,0,90)
const STONE='#bf9785',TRIM='#c8a291',DARK='#a68172',ROCK='#977f71',TILE='#9d7564',TILE2='#6f635e',OLDTILE='#97857a',COPPER='#8fb8a4',VOID='#2f2c2b',OAK='#6b5240',LIME='#e6dac6',GRASS='#7f8a55',PAVE='#bfa993',RED='#8f3d35'
const BARE=[[[-112,-26],[-20,-28],[60,-32],[166,-34],[166,24],[84,40],[20,44],[-60,56],[-112,60]]]
const NOTREES=[[[-104,-8],[-60,-16],[-14,-18],[36,-24],[60,-31],[84,-32],[104,-22],[134,-24],[158,-24],[166,-8],[158,10],[130,8],[92,26],[74,30],[46,36],[2,44],[-60,42],[-74,46],[-104,52],[-108,20]]]
const forest=clearOf([...NOTREES,[[-190,20],[-100,-20],[-96,52],[-66,46],[-100,110],[-190,110]]])
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
const sides=({F})=>({N:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),S:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),E:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),W:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
const {N,S,E,W:We}=sides(W),row=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(n>1?i/(n-1):.5))
const even=(f,every,a=0,b=f.long)=>{const n=Math.max(1,Math.round((b-a)/every));return Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n)}
const half=(x,z,r,from,to,n)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)/57.29578;return [x+Math.sin(a)*r,z-Math.cos(a)*r]})
const outer=ring=>facesOf([...ring].reverse())

function more(k,ground){k.using({ink:STONE,kind:RUBBLE},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:TILE2,metal:'#4d5a55'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:TILE,lead:'#9a6a55'}),t=tools(k,m,o)
  west(k,m,o,t);garden(k,m,o,t);dwelling(k,m,o,t);keep(k,m,o,t);link(k,m,o,t);gatehouse(k,m,o,t);yard(k,m,o,t);zwinger(k,m,o,t,ground);park(k,m,o,t,ground)
})}

function tools(k,m,o){
  const {loose,block}=m,{cap,gallery}=caps(k,m),spot=(f,u,out,y)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  const slits=(f,us,y,h=1,w=.2)=>loose(VOID,PLAIN,()=>{for(const u of us)block(f,u-w/2,u+w/2,y,y+h,.02)})
  /** A window with a cross of stone and small panes. n lights beside each other. */
  const win=(f,u,y,w=1.5,h=1.9,n=2,own={})=>o.cross(f,u,y,w,h,{n,cross:h>1.7?[.62]:[],rim:.16,post:.14,deep:.4,panes:2,sill:false,ink:TRIM,...own})
  /** A wide gun port with a shutter of oak. */
  const port=(f,u,y,w=1.6,h=1.1)=>{loose(TRIM,PLAIN,()=>block(f,u-w/2-.18,u+w/2+.18,y+h,y+h+.28,.05));return [[f.at(u),y,'rect',w,h,.7,'dark']]}
  const shutter=(f,u,y,w,h)=>{loose(OAK,WOOD,()=>k.quad(spot(f,u-w/2,.05,y+h),spot(f,u-w/2,.75,y+h*.25),spot(f,u+w/2,.75,y+h*.25),spot(f,u+w/2,.05,y+h)));loose(OAK,WOOD,()=>k.quad(spot(f,u+w/2,.04,y+h),spot(f,u+w/2,.74,y+h*.25),spot(f,u-w/2,.74,y+h*.25),spot(f,u-w/2,.04,y+h)))}
  /** Closed shutters in the blue and white squares of the castle. */
  const check=(f,u,y,w,h,o=.04)=>{for(let i=0;i<2;i++)for(let j=0;j<3;j++)loose((i+j)%2?'#e9e4d8':'#5f7f98',PLAIN,()=>block(f,u-w/2+i*w/2,u-w/2+(i+1)*w/2,y+j*h/3,y+(j+1)*h/3,o))}
  const consoles=(f,y,{a=0,b=f.long,out=.5,h=.9,w=.32,every=1}={})=>{const n=Math.max(1,Math.round((b-a)/every));loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n;block(f,u-w/2,u+w/2,y,y+h,out,-.05,out*.2)}})}
  const quoins=(f,y0,y1,own)=>{m.quoins(f,0,y0,y1,{h:.7,out:.04,...own});m.quoins(f,f.long,y0,y1,{h:.7,out:.04,...own})}
  /** A tiled roof over four corners in order; the ridge runs from r (between corners 3 and 0) to s (between 1 and 2). */
  const tiles=(c,r,s,y,top,own={})=>o.hip(c,r,s,y,top,{ink:TILE,kind:TILES,ridge:own.ink===TILE2?'#5d534f':'#8e5b48',over:.4,...own})
  /** A sloping plane of tiles, front and back. */
  const plane=(a,b,c,d,ink=TILE)=>k.using({ink,kind:TILES,loose:true},()=>{o.up(a,b,c,d);const q=[a,b,c,d].map(p=>[p[0],p[1]-.16,p[2]]);const s=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2]);k.polygon(s>=0?q.reverse():q)})
  /** A wall with a small tiled roof along the top. path: [x, z, top], the outside on the right hand. foot(x, z): where it starts. */
  const roofed=(path,foot,{thick=1.4,lift=.75,slit=3.4,over=.35,ink=STONE,roof=TILE}={})=>{for(let i=0;i<path.length-1;i++){
    const a=path[i],b=path[i+1],f=face(a,b),L=f.long,n=Math.max(1,Math.round(L/7)),top=u=>a[2]+(b[2]-a[2])*u/L
    for(let j=0;j<n;j++){const u=j*L/n-(j?0:.25),v=(j+1)*L/n+(j<n-1?0:.25),lo=Math.min(foot(...f.at(u,1)),foot(...f.at(v,1)))-1.6,A=(q,e,y)=>spot(f,q,e,y),h=-thick
      k.using({ink,kind:RUBBLE},()=>{k.quad(A(u,0,lo),A(v,0,lo),A(v,0,top(v)),A(u,0,top(u)));k.quad(A(v,h,lo),A(u,h,lo),A(u,h,top(u)),A(v,h,top(v)));if(!j)k.quad(A(u,h,lo),A(u,0,lo),A(u,0,top(u)),A(u,h,top(u)));if(j===n-1)k.quad(A(v,0,lo),A(v,h,lo),A(v,h,top(v)),A(v,0,top(v)))})
      plane(A(u,over,top(u)-.12),A(v,over,top(v)-.12),A(v,h/2,top(v)+lift),A(u,h/2,top(u)+lift),roof);plane(A(v,h-over,top(v)-.12),A(u,h-over,top(u)-.12),A(u,h/2,top(u)+lift),A(v,h/2,top(v)+lift),roof)}
    if(slit)for(const u of even(f,slit))slits(f,[u],top(u)-1.7,.8,.22)}}
  /** Half-timbering on a wall: posts, rails and struts. */
  const frame=(f,y0,y1,{a=0,b=f.long,every=1.4,rails=[.5],ink=OAK}={})=>loose(ink,WOOD,()=>{const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;block(f,a,b,y0,y0+.24,.08);block(f,a,b,y1-.24,y1,.08);for(const r of rails)block(f,a,b,y0+(y1-y0)*r-.08,y0+(y1-y0)*r+.08,.06);for(let i=0;i<=n;i++)block(f,Math.max(a,a+i*e-.11),Math.min(b,a+i*e+.11),y0,y1,.07);for(const [i,d] of [[0,1],[n-1,-1]])k.beam(spot(f,a+i*e+(d>0?.1:e-.1),.02,y0+.2),spot(f,a+i*e+(d>0?e-.1:.1),.02,y1-.2),.14,.16)})
  /** Rock: three ragged steps over a ring, drawn in to the middle by `shrink` metres. */
  const crag=(ring,y0,y1,shrink=1.6)=>{
    const R=ring.flatMap((a,i)=>{const b=ring[(i+1)%ring.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.2));return Array.from({length:n},(_,j)=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}),n=R.length,mid=R.reduce((s,q)=>[s[0]+q[0]/n,s[1]+q[1]/n],[0,0]),h=(i,k)=>Math.abs(Math.sin(i*12.9898+k*78.233)*43758.5453)%1
    const L=[[0,0],[.42,.25],[.5,.62],[.86,.8],[1,1.5]].map(([t,c],k)=>R.map((p,i)=>{const l=Math.hypot(p[0]-mid[0],p[1]-mid[1]),e=k?Math.max(.2,(l-shrink*(c+h(i,k)*.7))/l):1;return [mid[0]+(p[0]-mid[0])*e,y0+(y1-y0)*(k?t-h(i,k+9)*.13:0),mid[1]+(p[1]-mid[1])*e]})),top=[mid[0],y1+.2,mid[1]]
    k.using({ink:ROCK,kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++){const j=(i+1)%n;for(let q=0;q<4;q++){const [a,b,c,d]=[L[q][i],L[q][j],L[q+1][j],L[q+1][i]];k.polygon([b,a,d]);k.polygon([b,d,c])}k.polygon([L[4][j],L[4][i],top])}})
  }
  return {spot,slits,win,port,shutter,check,consoles,quoins,tiles,plane,roofed,frame,crag,cap,gallery}
}

/** The Great Bastion at the western end: two round towers with a shield of walls between them. */
function west(k,m,o,{spot,slits,win,port,shutter,consoles,quoins,tiles,crag,frame}){
  const {loose,block}=m
  k.using(story(['Great Bastion','Großes Bollwerk'],['After 1479 the counts of Tierstein closed the ridge with this bulwark against cannon. In the southern tower the walls are up to 9 m thick.','Nach 1479 riegelten die Grafen von Tierstein den Bergrücken mit diesem Bollwerk gegen Kanonen ab. Im Südturm sind die Mauern bis zu 9 m dick.']),()=>{
    // Southern tower: a wide drum with a low tiled roof around a second, narrower one.
    const c=[-73.8,27],R=10,body=[[-64.4,18],[-63.8,27],...half(...c,R,90,270,26).slice(1,-1),[-83.8,27],[-83,18]].reverse(),O=[]
    for(const b of [120,160,200,240]){const f=side(...c,R*.985,b,2);O.push(f)}
    k.using({kind:ASHLAR},()=>{k.solid([...body],-6,26.6);k.using({ink:STONE},()=>k.cone(...c,R+1.4,R+.02,-6,14,40))});loose(VOID,PLAIN,()=>{for(const [b,y] of [[130,4.5],[205,3.5],[250,6],[165,12],[232,13],[118,20.4],[150,20.4],[182,20.4],[214,20.4],[246,20.4]]){const f=side(...c,R+.02,b,1.7);k.solid([f.at(0,.03),f.at(1.7,.03),f.at(1.7,-.6),f.at(0,-.6)],y,y+.8)}})
    loose(TRIM,PLAIN,()=>{for(const [b,y] of [[130,4.5],[205,3.5],[250,6],[165,12],[232,13],[118,20.4],[150,20.4],[182,20.4],[214,20.4],[246,20.4]]){const f=side(...c,R+.04,b,2.3);k.solid([f.at(0,.06),f.at(2.3,.06),f.at(2.3,-.7),f.at(0,-.7)],y+.8,y+1.15);k.solid([f.at(0,.06),f.at(2.3,.06),f.at(2.3,-.7),f.at(0,-.7)],y-.3,y)}})
    const edge=half(...c,R,84,276,30);k.corbels([...edge].reverse(),24.2,{closed:false,out:.5,high:1,wide:.34,every:.95});
    const low=half(...c,R+.95,80,280,28),up=half(...c,7.7,80,280,28);k.using({ink:STONE},()=>k.solid([...half(...c,R+.5,82,278,28),[-82,20],[-66,20]].reverse(),25.1,26.7));k.using({ink:TILE,kind:TILES},()=>{for(let i=0;i<28;i++){o.up(at(low[i],26.5),at(low[i+1],26.5),at(up[i+1],30.2),at(up[i],30.2));k.polygon([at(low[i+1],26.4),at(low[i],26.4),at(up[i],26.4),at(up[i+1],26.4)].reverse())}})
    for(const b of [104,130,156,182,208,234,260]){const f=side(...c,R+.55,b,.9);loose(VOID,PLAIN,()=>block(f,.1,.8,25.5,26.2,.02))}
    const inner=[[-66,21.6],...half(...c,7.8,90,270,20),[-81.4,21.6]];k.solid([...inner].reverse(),24,34.2);for(const b of [100,122,144,166,188,210,232,254]){const f=side(...c,7.86,b,1.1);loose(TRIM,PLAIN,()=>block(f,-.12,1.22,31.5,33.3,.03));loose(VOID,GLASS,()=>block(f,0,1.1,31.7,33.1,.06));loose(TRIM,PLAIN,()=>block(f,.5,.6,31.7,33.1,.1))}
    const eave=[[-65.3,21],...half(...c,8.5,90,270,18),[-82.1,21]],tip=[-74.4,41.6,27];k.using({ink:TILE,kind:TILES},()=>{for(let i=0;i<eave.length;i++)o.up(at(eave[i],34),at(eave[(i+1)%eave.length],34),tip);k.polygon(eave.map(q=>at(q,33.95)))});m.finial(-74.4,41.4,27,2.4)
    k.solid([[-79.6,31],[-78.4,31],[-78.4,32.2],[-79.6,32.2]],34,39.4)
    // House between the towers.
    const w=We(-75.6,-.5,22),e=E(-65.4,-.5,22),n=N(-.5,-75.6,-65.4),OO=[]
    for(const u of [3,7,11,15,18.6])OO.push(...win(e,e.long-u,24.6,1.3,1.7));for(const u of [4,9,14])OO.push(...port(e,e.long-u,20.4,1.2,1));for(const u of [6.4,9.4,12.4])OO.push(...win(w,u,26,1,1.3,1));OO.push(...win(n,n.long/2-2,24.4,1.4,1.8),...win(n,n.long/2+2,24.4,1.4,1.8),...port(n,n.long/2,17,1.6,1))
    k.solid([[-75.6,-.5],[-65.4,-.5],[-65.4,22],[-75.6,22]],0,28.4,{openings:OO});tiles([[-75.6,0],[-75.6,22.4],[-65.4,22.4],[-65.4,0]].reverse(),[-70.4,0],[-70.4,22.4],28.4,34.6,{gables:[1,1]});m.gable(n,28.3,35.4,{thick:.7});m.steps(n,28.3,35.6,{n:6,ink:TRIM});m.gable(S(22.2,-75.6,-65.4),28.3,35.2,{thick:.6});slits(n,[n.long/2],30,1.2,.6);quoins(n,12,28)
    for(const [x,z,y] of [[-73.8,5.6,36],[-73.4,12.4,35.6],[-66.8,15.6,34.6]])m.chimney(x,z,0,29,y,{l:1.2,w:1,flues:0});for(const [x,z,t] of [[-68,3,90],[-68,8.6,90],[-68,19,90],[-72.8,9,270]])m.dormer(x,z,t,31,{w:.9,h:.8,deep:1.6,ink:TILE,kind:TILES})
    // Shield wall towards the ridge, with a terrace behind it and a guard house across.
    const sh=We(-80.8,4,20),P=[...port(sh,3,18,1.5,1),...port(sh,7.4,18,1.5,1),...port(sh,5.2,9,1.4,.9),...port(sh,12.6,12,1.4,.9)];k.solid([[-80.8,4],[-75.4,4],[-75.4,20],[-80.8,20]],2,25.6,{openings:P,top:[PAVE,PAVING]});k.parapet([[-80.8,5],[-76,5],[-76,14.8],[-80.8,14.8]],25.5,{thick:.6,breast:.9,high:.9,merlon:1.4,gap:.8,loops:false});for(const u of [3,7.4])shutter(sh,u,18,1.5,1)
    // A hoist house of oak and lime that hangs over the wall.
    k.solid([[-80.8,14.8],[-73.4,14.8],[-73.4,20],[-80.8,20]],2,25.6);{const g=[[-82.6,14.9],[-73.4,14.9],[-73.4,19.9],[-82.6,19.9]],gw=We(-82.6,14.9,19.9),gn=N(14.9,-82.6,-73.4),gs=S(19.9,-82.6,-73.4);k.using({ink:LIME,kind:PLASTER},()=>{k.solid(g,25,29.7,{openings:[...win(gw,1.4,26.7,1.1,1.4,1,{ink:OAK}),...win(gw,3.6,26.7,1.1,1.4,1,{ink:OAK})]});m.gable(gw,29.6,32.8,{thick:.4,cope:OAK})});frame(gw,25,29.7);frame(gn,25,29.7,{every:1.6});frame(gs,25,29.7,{every:1.6});tiles([[-83,20.3],[-73,20.3],[-73,14.5],[-83,14.5]],[-83,17.4],[-74.6,17.4],29.6,32.8,{gables:[1,1]});loose(OAK,WOOD,()=>{for(const u of [.2,2.5,4.8])k.beam(spot(gw,u,-1.8,22.4),spot(gw,u,-.1,25),.26,.26);for(const u of [.2,2.5,4.8])block(gw,u-.14,u+.14,24.7,25.05,.12,-1.8)})}
  })
  k.using(story(['North tower of the Great Bastion','Nordturm des Großen Bollwerks'],['The northern tower wears a pointed roof of green copper.','Der nördliche Turm trägt ein Spitzdach aus grünem Kupfer.']),()=>{
    const c=[-81.1,-.4],r=5.7;k.using({ink:DARK},()=>k.cone(...c,r+.9,r,1,7,30));k.solid(round(...c,r,30),0,23.9);for(const [b,y] of [[230,9],[275,9],[320,9],[0,9],[250,15],[300,15],[345,15],[230,20.6],[262,20.6],[294,20.6],[326,20.6],[358,20.6],[30,20.6]]){const f=side(...c,r+.02,b,1.3);loose(TRIM,PLAIN,()=>block(f,-.2,1.5,y-.2,y+1.05,.05));loose(VOID,PLAIN,()=>block(f,0,1.3,y,y+.85,.09))}
    k.corbels(round(...c,r,34),22.4,{out:.4,high:.8,wide:.3,every:.9});k.solid(round(...c,r+.42,30),23.1,24);k.using({ink:COPPER,kind:PLAIN},()=>{k.cone(...c,r+1,2.9,23.9,30.4,8);k.cone(...c,2.92,.08,30.35,36,8,{under:false})});m.finial(c[0],35.8,c[1],2.2);loose('#7ea893',PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.7854,p=q=>[c[0]+Math.sin(a)*q,c[1]-Math.cos(a)*q];k.beam(at(p(r+.95),24.05),at(p(2.9),30.5),.16,.14);k.beam(at(p(2.9),30.5),at(p(.05),36),.14,.12)}})
  })
  k.using({ink:ROCK,kind:RUBBLE},()=>crag([[-88,2],[-88,17],[-79,22],[-79,2]].reverse(),1,10.4,1.4))
}

const SOUTH=[[-64,22.6,26.2],[-55,19.8,26],[-44,16.4,25.8],[-36,14,25],[-27,11.8,22.8],[-13.6,8.8,22.8]]
const NORTH=[[-16.4,-6.6,23],[-30,-6.4,22.4],[-33,-7.4,26],[-45,-7.8,26.2],[-55,-6.4,26.2],[-66,-3.6,26.2],[-75.6,-1.8,26.4]]
/** The garden high up between the Great Bastion and the dwelling. */
function garden(k,m,o,{spot,slits,roofed,crag,gallery}){
  const {loose,block}=m
  k.using(story(['Upper garden','Hochgarten'],['The upper garden between the Great Bastion and the dwelling could be cut off by drawbridges on both sides.','Der Hochgarten zwischen dem Großen Bollwerk und den Wohnbauten ließ sich auf beiden Seiten durch Zugbrücken abriegeln.']),()=>{
    const inn=(p,d)=>p.map(([x,z])=>[x,z+d]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid([...inn(NORTH.slice(1),.5).reverse(),...inn(SOUTH.slice(0,5),-.5).reverse()].filter(q=>q[0]>-66),2,18.2,{top:[GRASS,CLOTH]}))
    roofed(SOUTH.map(q=>q).reverse().map(q=>q).reverse(),()=>3,{thick:3.4,lift:1.5,slit:3,roof:OLDTILE});roofed(NORTH,()=>5,{thick:2.6,lift:1.2,slit:3,roof:OLDTILE})
    // Rock under the walls.
    k.using({ink:STONE},()=>{});crag([[-48,14],[-48,21.6],[-40,23.4],[-31,23],[-28,19],[-24,16],[-24,10]].reverse(),-3,8.4,2);crag([[-10,8],[-10,16.4],[-2,17.2],[4,16],[9,17.6],[15,15.4],[15,8]].reverse(),-6,8.6,2);crag([[-62,-4],[-62,-11.6],[-50,-12.6],[-38,-11.4],[-20,-10.6],[-18,-4]],1,10,2.4)
    // Ditch with a drawbridge before the dwelling, stairs up to the bastion.
    k.solid([[-23.4,3.4],[-14,3.4],[-14,5.6],[-23.4,5.6]],15.4,16.2,{top:[OAK,WOOD]});loose(OAK,WOOD,()=>{for(const z of [3.5,5.5]){k.beam([-23.4,17.2,z],[-15,17.2,z],.12);for(let x=-23;x<-15;x+=1.6)k.beam([x,16.2,z],[x,17.2,z],.1)}})
    for(let i=0;i<6;i++)k.solid([[-65.4+i*1.3,9.6],[-64.1+i*1.3,9.6],[-64.1+i*1.3,12.6],[-65.4+i*1.3,12.6]],16,24.4-i*1.05,{top:[PAVE,PAVING]});k.solid([[-65,13],[-58,14.4],[-58,21],[-64.4,22]],16,22.6,{top:[GRASS,CLOTH]})
  })
}

const HOUSE=[[-17,-14.2],[-5.2,-14.2],[-5,-12.6],[14,-12.6],[14,-1.6],[13.4,3.6],[14,11.4],[14,12.7],[-9,11.2],[-13.7,8.8]]
/** Three wings around the inner court. */
function dwelling(k,m,o,{check,spot,slits,win,port,consoles,quoins,tiles,crag,frame,gallery,plane}){
  const {loose,block}=m
  /** The uppermost floor stands out on corbels and has a row of small windows. */
  const upper=list=>{for(const [f,a,b] of list){consoles(f,24.6,{a,b,out:.42,h:.8,every:.9});k.solid([f.at(a-.3,.45),f.at(b+.3,.45),f.at(b+.3,-.1),f.at(a-.3,-.1)],25.4,28.5);for(const u of even(f,2.3,a,b)){loose(TRIM,PLAIN,()=>block(f,u-.5,u+.5,26.3,27.6,.49));loose(VOID,GLASS,()=>block(f,u-.35,u+.35,26.45,27.45,.52))}}}
  k.using(story(['Dwelling','Wohnbau'],['Three wings close round a narrow court. The southern one held the most comfortable rooms. Bodo Ebhardt rebuilt the ruin for Emperor Wilhelm II between 1900 and 1908.','Drei Flügel umschließen einen engen Hof. Im südlichen lagen die bequemsten Wohnungen. Bodo Ebhardt baute die Ruine von 1900 bis 1908 für Kaiser Wilhelm II. wieder auf.']),()=>{
    const wr=[[-17,-14.2],[-5.2,-14.2],[-4.4,8],[-9,11.2],[-13.7,8.8]],wf=face([-17,-14.2],[-13.7,8.8]),wn=N(-14.2,-17,-5.2),we=face([-4.4,8],[-5.2,-14.2]),W1=[]
    for(const u of row(3,20,5))W1.push(...win(wf,u,22,1.7,2.4));for(const u of [6,14])W1.push(...port(wf,u,15,.8,1.2));for(const u of [3.4,8.4])W1.push(...win(wn,u,22.4,1.7,2.4),...win(wn,u,17,1.3,1.8),...win(wn,u,10.4,.8,1.2,1))
    for(const u of [3,6,9.2])W1.push(...win(we,u,22.4,1.5,2),...win(we,u,18.2,1.2,1.7));k.solid(wr,0,28.4,{openings:W1});quoins(wf,6,28.2);quoins(wn,4,28.2)
    tiles([[-4.6,-14],[-3.6,9],[-13.6,10],[-17,-14]],[-11.2,-9.4],[-9,5.6],28.4,34.2,{over:.45,ink:TILE2});for(const [x,z,y] of [[-11.8,-12,36],[-13.6,2.6,35.4]])m.chimney(x,z,0,29,y,{l:1.6,w:1.1,flues:0});for(const [x,z,t] of [[-13.4,-6,262],[-12.8,-1,262],[-12.2,4.4,262],[-7.4,-4,82]])m.dormer(x,z,t,30.4,{w:1,h:.9,deep:1.8,ink:TILE2,kind:TILES})
    // North wing with its buttresses.
    const nr=[[-5,-12.6],[14,-12.6],[14,-1.6],[-1,-1.6],[-1,-7.6],[-5,-7.6]],nf=N(-12.6,-5,14),ns=S(-1.6,-1,14),N1=[];for(const u of [3,7.2,11.4,15.6]){N1.push(...win(nf,u,23.4,1.3,1.7),...win(nf,u,18.4,1.1,1.5),...win(nf,u,12.6,.7,1.1,1))}for(const u of [3,6.6,10.2,13])N1.push(...win(ns,u,23.6,1.3,1.8));k.solid(nr,0,27.6,{openings:N1})
    tiles([[14.2,-1.4],[-3,-1.4],[-5,-12.8],[14.2,-12.8]],[14.2,-7.8],[-6,-7.8],27.6,32.4,{gables:[1,1],over:.4,ink:TILE2});m.gable(E(14.1,-12.6,-1.6),27.5,32.6,{thick:.5});for(const u of [1.2,5.2,9.4,13.6,18])for(const [y0,y1,d] of [[-1,5,3],[5,11,2],[11,19,1.1]]){k.solid([nf.at(u-.7,d),nf.at(u+.7,d),nf.at(u+.7,-.2),nf.at(u-.7,-.2)],y0,y1);loose(TRIM,PLAIN,()=>k.quad(spot(nf,u-.76,d+.06,y1),spot(nf,u+.76,d+.06,y1),spot(nf,u+.76,d*.55,y1+.9),spot(nf,u-.76,d*.55,y1+.9)))}
    m.chimney(5.4,-9.4,90,29,35,{l:1.8,w:1.1,flues:0});for(const x of [0,9.6])m.dormer(x,-10.4,0,29,{w:1,h:.9,deep:1.8,ink:TILE2,kind:TILES})
    // South wing, the great front above the rock.
    const sr=[[-4.6,3.6],[14.4,3.6],[25.6,4],[25.6,10.6],[14,10.6],[14,12.7],[-9,11.2]],sf=face([-9,11.2],[14,12.7]),se=S(10.6,14,25.6),sn=N(3.6,-4.6,13.6),S1=[];for(const u of [2.4,6.4,14.6,17.4,20.6])S1.push(...win(sf,u,20.6,1.4,2.2));for(const u of [4.4,8.2,16,20.4])S1.push(...win(sf,u,15.8,1.2,1.8));for(const u of [6,12.4,18])S1.push(...port(sf,u,11.4,.8,1));for(const u of [2.6,6,9.4])S1.push(...win(se,u,20.8,1.4,2));for(const u of row(2.6,15.6,4))S1.push(...win(sn,u,23.4,1.3,1.8))
    k.solid(sr,0,28.8,{openings:S1});quoins(sf,8,28.6);upper([[wf,0,wf.long],[wn,0,wn.long],[sf,0,sf.long],[se,0,se.long],[face([-13.7,8.8],[-9,11.2]),0,5.3]]);tiles([[-9.2,11.4],[14.2,12.9],[14.2,3.3],[-6,3.3]],[-8,7.6],[14.2,7.4],28.6,33.8,{gables:[1,1],ink:TILE2});tiles([[14,10.8],[25.8,10.8],[25.8,3.8],[14,3.8]],[14,7.4],[25.8,7.4],28.6,33.8,{gables:[1,1],ink:TILE2});m.gable(E(25.8,3.8,10.8),28.5,34,{thick:.5});m.gable(E(14.2,3.3,12.9),28.5,33.9,{thick:.3})
    for(const [x,z,y] of [[7.6,6.2,35.6],[17,7.6,36],[-3,8.6,35]])m.chimney(x,z,90,30,y,{l:1.8,w:1.1,flues:0});for(const x of [-4.6,1,6,11.4,18.6,22.6])m.dormer(x,9.6,180,30.3,{w:1.1,h:1,deep:2,ink:TILE2,kind:TILES})
    // The little spire of the chapel on the ridge.
    {const c=[-4.6,7.6];k.using({ink:COPPER,kind:PLAIN},()=>{k.cone(...c,1.15,.75,32.8,34.4,8);k.cone(...c,1,.7,36.1,36.5,8);k.cone(...c,.72,.04,36.4,40.2,8,{under:false})});loose(COPPER,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.7854;k.beam([c[0]+Math.sin(a)*.62,34.3,c[1]+Math.cos(a)*.62],[c[0]+Math.sin(a)*.62,36.2,c[1]+Math.cos(a)*.62],.14,.14)}});m.finial(c[0],40,c[1],1)}
    // A privy on corbels on the west side.
    {const f=wf,a=5;k.solid([f.at(a,1.1),f.at(a+1.7,1.1),f.at(a+1.7,-.1),f.at(a,-.1)],15.6,18.6);for(const u of [a+.2,a+1.1])k.solid([f.at(u,.9),f.at(u+.4,.9),f.at(u+.4,-.1),f.at(u,-.1)],14.8,15.7);plane(spot(f,a-.1,1.3,18.5),spot(f,a+1.8,1.3,18.5),spot(f,a+1.8,0,19.6),spot(f,a-.1,0,19.6),TILE2)}
    // Oriel on the south front.
    {const f=sf.part(9.6,12.6,1.4);k.using({ink:TRIM},()=>{const a=sf.at(9.6),b=sf.at(12.6),c=f.at(3),d=f.at(0);k.solid([a,b,c,d].reverse(),20,24.6);for(let i=0;i<4;i++){const q=.35*(i+1);k.solid([sf.at(10.9-q,-.1),sf.at(11.3+q,-.1),sf.at(11.3+q,q),sf.at(10.9-q,q)],18.2+i*.45,18.7+i*.45)}});loose('#3c4246',GLASS,()=>{for(const u of [.35,1.7])block(f,u,u+.95,21.4,23.4,.03)});tiles([f.at(-.1,.1),f.at(3.1,.1),sf.at(12.7),sf.at(9.5)],f.at(1.5,-1),f.at(1.5,-1.02),24.6,26.6,{over:.1})}
  })
  k.using(story(['Inner court','Innenhof'],['Galleries of wood and stone run round the court. A round stair tower stands in its corner.','Galerien aus Holz und Stein umgeben den Hof. In der Ecke steht ein runder Treppenturm.']),()=>{
    k.using({ink:PAVE,kind:PAVING},()=>k.solid([[-5,-8],[14,-8],[14,4],[-5,4]],0,16.6));const c=[-2,1];const H=[];for(const [b,y] of [[60,18],[80,20.6],[100,23.2],[60,25.6]]){const f=side(...c,2.05,b,.8);H.push([f.at(.4),y,'rect',.6,1.3,.3,'pane'])}k.solid(drum(...c,2.05,[[60,.8],[80,.8],[100,.8]],24),16,29,{openings:H});k.using({ink:TILE2,kind:TILES},()=>k.cone(...c,2.5,.06,28.9,33,20));m.finial(-2,32.8,1,1.4)
    for(const y of [20.4,24.6]){gallery([[13.4,-.2],[0,-.2]],y,y+3.2,1.4,{every:2.6,ink:OAK});gallery([[0,2.2],[13.4,2.2]],y,y+3.2,1.4,{every:2.6,ink:OAK})}
    m.arch(S(-1.6,-1,14),4,16.6,18.4,1,.2,.1,8);k.solid(round(8.6,1.2,1,12),16.6,17.5)
  })
}

const KEEP=[[13.7,-6.3],[25.5,-7],[26.1,4.4],[14.4,5.1]]
function keep(k,m,o,{check,spot,slits,win,port,consoles,quoins,tiles}){
  const {loose,block}=m
  k.using(story(['Keep','Bergfried'],['The square keep stands on the highest rock. In the 15th century it was lower; Wilhelm II wanted it tall enough to be seen from the plain.','Der viereckige Bergfried steht auf dem höchsten Felsen. Im 15. Jahrhundert war er niedriger; Wilhelm II. wollte ihn weithin sichtbar haben.']),()=>{
    const sidesOf=[face(KEEP[1],KEEP[0]),face(KEEP[2],KEEP[1]),face(KEEP[3],KEEP[2]),face(KEEP[0],KEEP[3])],O=[],top=grow(KEEP,.65),U=[]
    for(const [i,f] of sidesOf.entries()){O.push(...port(f,f.long/2,36,.5,1.3));if(i!==2)O.push(...port(f,f.long/2+1.4,29.6,.5,1.2));quoins(f,i?20:6,41,{w:1})}
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(KEEP,2,42.6,{openings:O}));for(const f of [0,1,2,3].map(i=>face(top[(i+1)%4],top[i]))){const us=row(1.9,f.long-1.9,4);U.push(...us.flatMap(u=>win(f,u,44.7,.95,1.3,1)));for(const u of us.filter((_,i)=>i%3!==1))check(f,u,44.7,.95,1.3)}
    for(const f of sidesOf){const n=11,e=f.long/n;consoles(f,41,{out:.66,h:1.2,every:e,w:.42});loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++)m.arch(f.part(0,f.long,.36),(i+.5)*e,41.9,42,.3,.2,.3,5)})}
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(top,42.2,47.1,{openings:U}));for(const f of outer(top))loose(TRIM,PLAIN,()=>block(f,-.05,f.long+.05,43.9,44.1,.1))
    const e=grow(KEEP,1.5),lid={ink:COPPER,kind:PLAIN,ridge:'#7ea893',over:.1};tiles(e,[19.8,-1],[20.1,-1],47,56,lid)
    // Chimney, and a look-out on corbels towards the south.
    m.chimney(17.2,-3.6,0,48,54.6,{l:1.2,w:1,flues:0,ink:STONE});{const b=[[19.4,3.4],[23.6,3.2],[23.7,6.4],[19.5,6.6]],f=face(b[3],b[2]);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(b,42.4,48.4));for(const u of [.3,1.5,2.7,3.6])k.solid([f.at(u,-.2),f.at(u+.4,-.2),f.at(u+.4,-1.4),f.at(u,-1.4)],41.2,42.5);loose(VOID,GLASS,()=>{for(const u of [.6,1.8,3])block(f,u-.1,u+.7,46.2,47.6,.03)});const g=[[19,.6],[24.1,.4],[24.2,6.9],[19.1,7.1]];tiles([g[3],g[2],g[1],g[0]],[21.5,5.2],[21.5,.6],48.3,51.6,{...lid});}
    for(const [x,z] of [[15.6,-1.2],[24.6,-1.2],[20,-4.4]])m.dormer(x,z,x<18?270:x>22?90:0,50.4,{w:.8,h:.7,deep:1.6,ink:COPPER,kind:PLAIN});loose('#77716a',IRON,()=>k.cone(18.4,-.4,.09,.05,53,64,6))
    // An eagle of the empire on the tip.
    loose('#8d7747',IRON,()=>{const [x,z]=[20,-1];k.cone(x,z,.16,.1,55.8,58,8);k.cone(x,z,.1,.34,58,58.8,8);k.cone(x,z,.34,.12,58.8,59.7,8);k.cone(x,z-.16,.16,.05,59.6,60,6);for(const s of [-1,1]){k.polygon([[x,58.5,z],[x,59.4,z],[x+s*1.5,60.3,z]]);k.polygon([[x,59.4,z],[x,58.5,z],[x+s*1.5,60.3,z]]);k.polygon([[x,58.5,z],[x+s*1.5,60.3,z],[x+s*1.1,58.7,z]]);k.polygon([[x+s*1.5,60.3,z],[x,58.5,z],[x+s*1.1,58.7,z]])}})
  })
}

/** What lies between the keep and the lower yard: the shield, a narrow ward and the tower at its end. */
function link(k,m,o,{spot,slits,win,port,consoles,quoins,tiles,roofed,plane,frame}){
  const {loose,block}=m
  k.using(story(['Shield before the keep','Schildmauer vor dem Bergfried'],['A strong wall shields the keep against the lower yard. It ends in a square tower above the smithy.','Eine starke Mauer schützt den Bergfried gegen den unteren Hof. Sie endet in einem viereckigen Turm über der Schmiede.']),()=>{
    const r=[[25,-5.4],[32.4,-5.2],[33.2,-3.4],[33.2,1.6],[31.6,4.2],[26,5.4]],e=E(33.2,-3.4,1.6);k.solid(r,-1,23.4,{openings:[...win(e,2.5,19.6,1.5,1.9),...port(e,2.5,12,.8,1)]});for(const f of outer(r))consoles(f,21.6,{out:.3,h:.7});tiles([[25.4,4.9],[32.6,4.4],[32.6,-5.3],[25.4,-5.5]],[25.4,-.4],[32.6,-.4],23.4,31.6,{gables:[1,1]});m.gable(face([33,4.2],[33,-5.2]),23.3,32.6,{thick:.7});slits(face([33,4.2],[33,-5.2]),[4.6],25.6,1.2,.5)
    k.using({ink:STONE},()=>k.solid([[33,-5.4],[46,-6],[46,-1],[34.4,4]],-1.4,9,{top:[PAVE,PAVING]}));roofed([[47,-6.6,13],[33,-5.8,13]],()=>0,{thick:1.6});roofed([[33.6,5,12.6],[38.6,3.4,12.6],[47,-.2,12.6]],()=>-1,{thick:1.5})
    const t=[[47,-4.6],[54.6,-4.6],[54.6,2.8],[47.6,2.8]],O=[];for(const f of outer(t))O.push(...win(f,f.long/2,12.6,1.4,1.7),...port(f,f.long/2,7,.6,1.1));k.solid(t,-2,16,{openings:O});for(const f of outer(t)){consoles(f,14.6,{out:.3,h:.7});quoins(f,0,15.8)}tiles([t[0],t[1],t[2],t[3]],[50.9,-.9],[51.1,-.9],16,21.6,{ink:TILE2})
  })
  k.using(story(['Lion Gate and stairs','Löwentor und Treppen'],['A long stair climbs from the lower yard along the rock to a drawbridge and the Lion Gate, the only way into the dwelling.','Eine lange Treppe führt vom unteren Hof am Felsen entlang zu einer Zugbrücke und zum Löwentor, dem einzigen Zugang zum Wohnbau.']),()=>{
    const a=[[26,5.6],[34.6,5.2],[34.6,11.4],[26,11.4]];k.solid(a,-3,5.6,{openings:win(E(34.6,5.2,11.4),3,2.4,1.4,1.6)});tiles([a[1],a[2],a[3],a[0]],[30.3,5.2],[30.3,11.4],5.6,9.4,{gables:[1,1]});m.gable(S(11.4,26,34.6),5.5,9.6,{thick:.4});m.gable(N(5.2,26,34.6),5.5,9.6,{thick:.4})
    k.solid([[14,10.6],[25.8,10.6],[25.8,15],[14,14.4]],-4,14.6,{openings:[2.4,6,9.4].flatMap(u=>win(face([14,14.4],[25.8,15]),u,11.4,1.4,1.7))});plane([13.6,14.5,14.8],[26.2,14.5,15.4],[26.2,18.8,10.5],[13.6,18.8,10.5])
    const s=[[20,14.6],[26.2,14.8],[26.2,17],[20.4,17]];k.solid(s,-4,11);tiles([s[0],s[1],s[2],s[3]],[20,15.8],[26.2,15.8],11,13.4,{gables:[1,1]})
  })
}

/** The outer gatehouse with the gate of honour, south of the dwelling. */
function gatehouse(k,m,o,{spot,slits,win,port,consoles,quoins,tiles,frame}){
  const {loose,block}=m
  k.using(story(['Gatehouse','Torhaus'],['The gatehouse leads from the southern zwinger into the lower yard. A bay on corbels watches the way.','Das Torhaus führt vom südlichen Zwinger in den unteren Hof. Ein Erker auf Konsolen überwacht den Weg.']),()=>{
    const r=[[16.6,17.4],[27,16.6],[27.4,19.8],[35.4,19.4],[36.6,23.8],[19.6,28.2],[19,25],[16.8,24.6]],sf=face([19.6,28.2],[36.6,23.8]),wf=face([16.6,17.4],[16.8,24.6]),O=[...[3,7,11,14.6].flatMap(u=>win(sf,u,2.2,1.4,1.7)),[sf.at(5),-5,'round',2.8,4,1.2,'door'],...win(wf,3.4,2.6,1.4,1.7)];k.solid(r,-8,5.4,{openings:O});quoins(sf,-6,5.2);loose(TRIM,PLAIN,()=>{m.arch(sf,5,-5,-2.4,1.4,.42,.18,12);block(sf,3.4,6.6,-.6,1.4,.12);block(sf,3.2,6.8,1.4,1.65,.24);block(sf,3.2,6.8,-.85,-.6,.24)});loose('#a4744c',PLAIN,()=>block(sf,4.3,5.7,-.4,1.2,.2))
    tiles([[36.8,24.2],[17.2,27.6],[16.4,17],[36.8,18.6]],[36.6,20.8],[16.6,21],5.4,10.8,{gables:[1,1]});m.gable(wf,5.2,11.8,{thick:.6});{const b=wf.part(2.2,5,1.1);k.solid([wf.at(2.2,1.1),wf.at(5,1.1),wf.at(5,-.2),wf.at(2.2,-.2)],4.2,7.4);for(const u of [2.3,3.4,4.5])k.solid([wf.at(u,.9),wf.at(u+.4,.9),wf.at(u+.4,-.1),wf.at(u,-.1)],3.2,4.3);loose(VOID,GLASS,()=>{for(const u of [.5,1.6])block(b,u,u+.7,5.4,6.7,.03)});tiles([wf.at(2,1.3),wf.at(5.2,1.3),wf.at(5.2,-.1),wf.at(2,-.1)],wf.at(3.6,.2),wf.at(3.6,.18),7.4,9,{over:0})};m.gable(face([36.6,23.8],[35.4,19.4]),5.2,11,{thick:.5});tiles([[20,16.4],[27,16.4],[27,22],[20,22]].map((q,i,a)=>a[(i+1)%4]),[23.4,16.4],[23.4,22],5.6,11,{gables:[1,1]});m.gable(N(16.6,19.6,27.2),5.4,11.2,{thick:.4});for(const u of [6,11])m.dormer(...sf.at(u,-1.6),194,6.8,{w:1,h:.9,deep:1.8,ink:TILE,kind:TILES});m.chimney(23,22.6,0,8,12.8,{l:1.2,w:1,flues:0})
  })
}

/** The lower yard with the inn, the smithy, the eastern range and its two towers, one with the windmill. */
function yard(k,m,o,{check,spot,slits,win,port,shutter,consoles,quoins,tiles,roofed,plane,frame,gallery}){
  const {loose,block}=m
  k.using({ink:PAVE,kind:PAVING},()=>k.solid([[42,-19],[62,-19],[64,-13],[64,5],[52,8],[42,9],[36,16],[27,17],[26,12],[36,11],[36,5],[46,0]],-4,-.2))
  k.using(story(['Inn','Herberge'],['The long house on the south side of the lower yard held the inn of the castle.','Im langen Haus an der Südseite des unteren Hofes lag die Herberge der Burg.']),()=>{
    const s=face([36.6,23.8],[61.6,18.6]),r=[[36.4,24],[35,15.4],[41.4,9.6],[53,7.4],[63.4,5],[63.4,18.4]].reverse(),n1=face([53,7.4],[41.4,9.6]),n2=face([41.4,9.6],[35,15.4]),n3=face([63.4,5],[53,7.4]),O=[]
    for(const u of row(2.4,22.6,7))O.push(...win(s,u,1.6,1.3,1.6));for(const u of row(4,21,5))O.push(...port(s,u,-3,.9,.8));for(const [f,us] of [[n1,[2.4,6,9.4]],[n2,[2.2,6.2]],[n3,[2.4,8]]]){for(const u of us)O.push(...win(f,u,2,1.3,1.5));O.push([f.at(f.long*.5+1.7),-.2,'round',1.4,2.1,.4,'door'])}
    k.solid(r,-8.6,4.8,{openings:O});quoins(s,-8,4.6)
    const A=at([37.4,17.8],13.4),B=at([62.8,11.7],13.4),q=p=>at(p,4.6);k.using({ink:TILE2,kind:TILES},()=>{o.up(q([36.2,24.6]),q([63.4,19.2]),B,A);o.up(q([34.4,15.2]),A,q([36.2,24.6]));o.up(q([34.4,15.2]),q([41.2,8.9]),A);o.up(q([41.2,8.9]),q([52.9,6.7]),at([50,14.8],13.4),A);o.up(q([52.9,6.7]),q([63.6,4.4]),B,at([50,14.8],13.4));k.polygon([[36.2,24.6],[63.4,19.2],[63.6,4.4],[52.9,6.7],[41.2,8.9],[34.4,15.2]].map(p=>at(p,4.55)).reverse())});loose('#5d534f',PLAIN,()=>k.beam([A[0],A[1]+.05,A[2]],[B[0],B[1]+.05,B[2]],.3,.24))
    for(const u of [7,10.4,13.2,16,21])m.dormer(...s.at(u,-2.6),192,7.6,{w:1.2,h:1.1,deep:2.2,ink:TILE2,kind:TILES});m.chimney(41,14.6,0,10,15.6,{l:1.6,w:1,flues:0});m.chimney(50.5,13.4,0,11,15.4,{l:1.4,w:1,flues:0})
    // Gable of oak and lime over the door to the yard.
    const f=n3.part(4.2,8.6,.9),g=[n3.at(4.2,.9),n3.at(8.6,.9),n3.at(8.6,-6),n3.at(4.2,-6)].reverse();k.using({ink:LIME,kind:PLASTER},()=>{k.solid(g,-.4,8.6,{openings:[...win(f,2.2,4.6,1.9,1.5,3,{ink:OAK}),[f.at(2.2),-.2,'round',1.6,2.4,.4,'door']]});m.gable(f,8.5,12.2,{thick:.4,cope:OAK})});frame(f,3.6,8.6);loose(OAK,WOOD,()=>k.beam(spot(f,2.2,.04,8.6),spot(f,2.2,.04,12),.2,.16));tiles([n3.at(4,1.2),n3.at(8.8,1.2),n3.at(8.8,-6.4),n3.at(4,-6.4)].map((q,i,a)=>a[(i+1)%4]),n3.at(6.4,1.2),n3.at(6.4,-6.4),8.6,12.2,{gables:[1,1],ink:TILE2})
  })
  k.using(story(['South-eastern tower','Südostturm'],['A half-round tower guards the corner above the road.','Ein halbrunder Turm sichert die Ecke über der Straße.']),()=>{
    const c=[67,14.6],r=6.3;k.solid(round(...c,r,34),-13,8.6);for(const [b,y] of [[60,-4],[100,-4],[140,-4],[180,-4],[80,.2],[120,.2],[160,.2]]){const f=side(...c,r+.02,b,1.3);loose(TRIM,PLAIN,()=>block(f,-.18,1.48,y-.2,y+1.1,.05));loose(VOID,PLAIN,()=>block(f,0,1.3,y,y+.9,.09))}k.corbels(round(...c,r,34),3.3,{out:.5,high:.9,wide:.36,every:1.05});k.solid(round(...c,r+.55,34),4.1,8.8);for(let b=52;b<230;b+=22){const f=side(...c,r+.56,b,1.1);loose(TRIM,PLAIN,()=>block(f,-.15,1.25,6,7.7,.03));b%4?check(f,.55,6.2,.95,1.3,.06):loose(VOID,GLASS,()=>block(f,.08,1.02,6.2,7.5,.06))}k.using({ink:TILE2,kind:TILES},()=>k.cone(...c,r+1.1,.1,8.6,17.4,28));m.finial(67,17,14.6,2)
  })
  k.using(story(['Eastern range','Ostflügel'],['The eastern front stands between two round towers. A gallery of oak opens to the yard.','Die Ostfront steht zwischen zwei Rundtürmen. Zum Hof öffnet sich eine Galerie aus Eichenholz.']),()=>{
    const e=E(68,-15,9),w=We(62.9,-14,6),O=[...row(3,21,4).flatMap(u=>port(e,u,-4,1.2,.8)),...row(2.6,17.4,5).flatMap(u=>port(w,u,.6,.8,.9))];k.solid([[63,-15],[68,-15],[68,9],[63,9]],-12,8.8,{openings:O});loose(OAK,WOOD,()=>{for(const u of row(3,21,5))void u});tiles([[68.4,-15],[68.4,9.4],[62.6,9.4],[62.6,-15]],[65.8,-15],[65.8,9.4],8.8,11.6,{gables:[1,1],ink:TILE2});loose(VOID,PLAIN,()=>block(w,1,19,4.6,7.6,.03));loose(OAK,WOOD,()=>{block(w,.8,19.2,4.3,4.6,.2);block(w,.8,19.2,5.5,5.65,.16);block(w,.8,19.2,7.6,7.9,.2);for(let u=1;u<19.2;u+=1.8){block(w,u-.1,u+.1,4.6,7.6,.18);if(u<18)k.beam(spot(w,u,.1,6.9),spot(w,u+.7,.1,7.6),.12)}});consoles(e,3,{out:.45,every:1.05});k.solid([e.at(0,.5),e.at(e.long,.5),e.at(e.long,-.2),e.at(0,-.2)],3.8,8.8);for(const u of row(2,22,7)){loose(TRIM,PLAIN,()=>block(e,u-.65,u+.65,5.8,7.6,.54));u%2>1?check(e,u,6,.95,1.4,.58):loose(VOID,GLASS,()=>block(e,u-.48,u+.48,6,7.4,.58))}
  })
  k.using(story(['Tower with the windmill','Turm mit der Windmühle'],['','Auf den nordöstlichen Turm setzte Ebhardt eine Windmühle.'].map((s,i)=>i?s:'Ebhardt set a windmill on the north-eastern tower.')),()=>{
    const c=[66,-20.8],r=6;k.solid(round(...c,r,34),-13,9.4);for(const [b,y] of [[330,-3],[10,-3],[50,-3],[90,-3],[310,5],[340,5],[10,5],[40,5],[70,5],[100,5]]){const f=side(...c,r+.02,b,1.3);loose(TRIM,PLAIN,()=>block(f,-.18,1.48,y-.2,y+1.1,.05));loose(VOID,PLAIN,()=>block(f,0,1.3,y,y+.9,.09))}k.corbels(round(...c,r,34),7.8,{out:.4,high:.8,wide:.3,every:.95});k.solid(round(...c,r+.45,34),8.5,9.6)
    k.using({ink:TILE2,kind:TILES},()=>k.cone(...c,r+.95,2.3,9.5,17.2,28));
    // The mill itself: a small cap of wood in a gallery, with four sails.
    k.using({ink:OAK,kind:WOOD},()=>{k.cone(...c,3,3,17,17.3,12);k.cone(...c,1.9,1.75,17.2,19.4,8)});k.using({ink:TILE2,kind:TILES},()=>k.cone(...c,2.4,.06,19.3,22.2,8));m.finial(c[0],22,c[1],1.4)
    loose(OAK,WOOD,()=>{for(let i=0;i<12;i++){const p=(a,y)=>[c[0]+Math.sin(a*.5236)*2.9,y,c[1]-Math.cos(a*.5236)*2.9];k.beam(p(i,17.2),p(i,18.3),.1);k.beam(p(i,18.3),p(i+1,18.3),.09);k.beam(p(i,17.8),p(i+1,17.8),.06)}const f=side(...c,3.4,78,8);k.beam(spot(f,4,.2,18.7),spot(f,4,-2,18.7),.26,.26);for(let i=0;i<4;i++){const a=.62+i*Math.PI/2,p=(q,t)=>spot(f,4+Math.cos(a)*q-Math.sin(a)*t,.2,18.7+Math.sin(a)*q+Math.cos(a)*t);k.beam(p(.1,0),p(3.9,0),.15,.12);k.beam(p(.9,.7),p(3.9,.7),.07);k.beam(p(.9,-.35),p(3.9,-.35),.07);for(let j=0;j<7;j++)k.beam(p(.9+j*.5,-.35),p(.9+j*.5,.7),.06)}})
    // Towards the yard: a front of oak and lime over the door, with a hoist bay.
    {const f=side(...c,6.3,225,7),q=(a,b,d)=>[f.at(a,d),f.at(b,d),f.at(b,-4),f.at(a,-4)];k.solid(q(0,7,-.2),-1.5,4.6,{openings:[[f.at(3.6,-.2),-.2,'rect',1.5,2.4,.4,'door'],[f.at(1.4,-.2),1.2,'rect',.8,.9,.4,'dark']]});k.using({ink:LIME,kind:PLASTER},()=>k.solid(q(0,7,.1),4.5,9.4,{openings:win(f.part(0,7,.1),5,5.8,1.1,1.5,2,{ink:OAK})}));frame(f.part(0,7,.1),4.5,9.4,{every:1.2});const h=f.part(.6,3,.9);k.using({ink:LIME,kind:PLASTER},()=>{k.solid(q(.6,3,.9),7.2,14);m.gable(h,13.9,15.6,{thick:.3,cope:OAK})});frame(h,7.2,10.6,{every:1.2});frame(h,10.6,14,{every:1.2});loose(OAK,WOOD,()=>{block(h,.55,1.85,8,10,.09);block(h,.55,1.85,11.4,13.2,.09)});tiles([f.at(.2,1.4),f.at(3.4,1.4),f.at(3.4,-3),f.at(.2,-3)].map((v,i,a)=>a[(i+1)%4]),f.at(1.8,1.4),f.at(1.8,-3),13.9,15.7,{gables:[1,1],ink:TILE2});const [x,z]=f.at(5.9,-1);m.chimney(x,z,45,8,17,{l:1.4,w:1.1,flues:0})}
  })
  k.using(story(['Smithy','Schmiede'],['The smithy stands on the north side of the lower yard.','Die Schmiede steht an der Nordseite des unteren Hofes.']),()=>{
    roofed([[62,-20,10.4],[43,-20,10.4],[43,-7,10.6]],()=>-2,{thick:2.4,lift:1});gallery([[45.6,-17.4],[60,-17.4]],6.6,10,1.4,{ink:OAK})
    const r=[[46.2,-12.6],[54.4,-12.6],[54.4,-6.4],[46.2,-6.4]],e=E(54.4,-12.6,-6.4),s=S(-6.4,46.2,54.4),n=N(-12.6,46.2,54.4);k.using({ink:LIME,kind:PLASTER},()=>k.solid(r,-1,6.6,{openings:[...win(e,1.7,3.8,1.2,1.4,2,{ink:OAK}),...win(e,4.6,3.8,1.2,1.4,2,{ink:OAK}),[e.at(3.1),-.2,'round',2,2.6,.4,'door'],...win(n,4,3.8,1.4,1.4,2,{ink:OAK})]}));for(const f of [e,n,s])frame(f,3.2,6.6);tiles([r[1],r[2],r[3],r[0]],[50.3,-12.6],[50.3,-6.4],6.6,11,{gables:[1,1]});k.using({ink:LIME,kind:PLASTER},()=>{m.gable(n,6.5,11,{thick:.3,cope:OAK})});m.chimney(47.6,-8,0,8,13,{l:1.4,w:1.2,flues:0})
    k.solid([[46.4,-16.4],[53,-16.4],[53,-13.4],[46.4,-13.4]],-1,3);plane([53.3,2.9,-13.1],[46.1,2.9,-13.1],[46.1,5.2,-16.4],[53.3,5.2,-16.4]);k.solid(round(58.6,-3,1.3,12),-.6,.7);k.column(58.6,-3,.24,.6,2.6)
  })
}

/** The low outer walls all round. */
function zwinger(k,m,o,{spot,slits,win,port,consoles,quoins,tiles,roofed,crag},ground){
  const {loose,block}=m,foot=(x,z)=>ground(x,z)
  k.using(story(['Zwinger','Zwinger'],['A lower wall with small towers runs round the castle. Whoever broke through it stood in a narrow lane under the guns.','Eine niedrigere Mauer mit kleinen Türmen läuft um die Burg. Wer sie durchbrach, stand in einer engen Gasse unter den Geschützen.']),()=>{
    roofed([[-108,19,8],[-106,34,8],[-101.6,46.4,6],[-88,45,5.4],[-71,40,5],[-58,35.6,5.6],[-46.4,33.8,5.4]],foot,{roof:TILE2});roofed([[-39.4,32.8,5.4],[-24.4,27.6,4]],foot,{roof:TILE2});roofed([[-17.6,26,5.4],[-9,22.6,5.4]],foot,{roof:TILE2});roofed([[-12.4,13,6.4],[-9,22.6,5.4],[-5.6,33,-1]],foot,{slit:0,roof:TILE2});roofed([[2,36.4,-1],[14,32.8,-1],[28,28.8,-1.2],[39,25.4,-1]],foot,{roof:TILE2});roofed([[46.4,24.6,-1.4],[60,22.6,-1.4],[72.6,22.8,-3.8],[83.4,21.2,-6]],foot)
    const small=(x,z,r,y,tip,n=20)=>{const d=ground(x,z)-3;k.solid(round(x,z,r,n),d,y);for(const b of [100,140,180,220,260]){const f=side(x,z,r+.02,b,.9);loose(VOID,PLAIN,()=>block(f,.1,.8,y-2,y-1.3,.04))}k.using({ink:TILE2,kind:TILES},()=>k.cone(x,z,r+.5,.08,y-.1,tip,n))}
    small(-43,35.4,3.3,5.6,9.6);small(-2,36.6,4,3.4,8.2);small(86.4,20,3,-4.4,-.8);small(-91,45.6,2.8,5.6,8.8);small(-69.6,39.8,1.8,5.6,8)
    {const r=[[-24.4,25.4],[-17.6,25.4],[-17.6,31.6],[-24.4,31.6]],s=S(31.6,-24.4,-17.6);k.solid(r,-10,5.6,{openings:[...port(s,3.4,2.4,1.2,.9)]});tiles([r[1],r[2],r[3],r[0]],[-21,25.4],[-21,31.6],5.6,9.4,{ink:TILE2})}
    {const r=[[39,24.6],[46.6,23.8],[46.6,30.4],[39.6,30.8]],s=face([39.6,30.8],[46.6,30.4]);k.solid(r,-14,-.8,{openings:port(s,3.4,-4,1.2,.9)});tiles([r[1],r[2],r[3],r[0]],[42.8,24.2],[43.1,30.6],-.8,2.8,{ink:TILE2})}
    // The first gate, at the foot of the animal park, beside its round tower.
    roofed([[86.4,17.2,-4.6],[85.8,10.4,-4.4]],foot,{thick:1.6,slit:0,roof:TILE2});{const f=face([86.4,17.2],[85.8,10.4]);loose(TRIM,PLAIN,()=>m.arch(f,3.6,-11.4,-8.9,1.5,.42,.12,10));loose(OAK,WOOD,()=>k.polygon([spot(f,2.1,.05,-11.4),spot(f,5.1,.05,-11.4),...Array.from({length:9},(_,i)=>spot(f,3.6+Math.cos(i/8*Math.PI)*1.5,.05,-8.9+Math.sin(i/8*Math.PI)*1.3))]));for(const u of [1.6,4.6]){loose(TRIM,PLAIN,()=>block(f,u-.65,u+.65,-6.7,-5.2,.05));loose('#8a8063',WOOD,()=>block(f,u-.5,u+.5,-6.5,-5.4,.09))}}
    // North side.
    roofed([[84.4,-19.6,-4.6],[78,-29.6,-1.8]],foot,{roof:TILE2});roofed([[78,-29.6,-2],[60,-28.2,0],[46,-25.6,1.4],[33.4,-22,2.4],[20,-21.6,4.4]],foot,{roof:TILE2});roofed([[-32,-17.6,7.6],[-46,-16.6,8.4],[-56,-14.2,9.4],[-70,-11.8,9.6],[-84,-11,9]],foot,{roof:TILE2});small(78,-29.4,2.6,-.4,3.2);{const r=[[-39.4,-21],[-32,-21],[-32,-15.8],[-39.4,-15.8]];k.solid(r,-4,8.8);tiles([r[1],r[2],r[3],r[0]],[-35.7,-21],[-35.7,-15.8],8.8,11.4,{ink:TILE2})}
  })
}

/** The animal park in the east and the star-shaped bastion at its end. */
function park(k,m,o,{spot,slits,win,port,consoles,quoins,tiles,roofed,plane,frame},ground){
  const {loose,block}=m,foot=(x,z)=>ground(x,z)
  k.using(story(['Animal park','Tiergarten'],['Between the lower yard and the star bastion lay a walled park for animals.','Zwischen dem unteren Hof und dem Sternbollwerk lag ein ummauerter Tiergarten.']),()=>{
    roofed([[133.6,-19.4,-4.4],[110,-19.2,-2],[84.4,-19.2,-1.8]],foot);roofed([[84.8,10.4,-2.2],[110,5.8,-3.6],[133.6,1.8,-5.6]],foot);k.solid([[84.2,-19],[85.6,-19],[85.6,10.4],[84.2,10.4]],-13,-3.6,{openings:port(We(84.2,-19,10.4),14,-9,2,3)})
  })
  k.using(story(['Star bastion','Sternbollwerk'],['The eastern tip of the castle has the plan of half a star, so that guns could cover every side. Wooden fronts look into its small yard.','Die Ostspitze der Burg hat den Grundriss eines halben Sterns, so ließen sich alle Seiten mit Geschützen decken. Zum kleinen Hof zeigen hölzerne Fronten.']),()=>{
    const r=[[133,-19.8],[143,-19.4],[153,-21.6],[154.2,-13.2],[160.4,-10.6],[160.4,-6.2],[154.8,-4],[152.6,5.4],[143,2.6],[133,2]],y=-9.2,hole=[[134,-12.6],[134,-5.2],[144,-5.2],[144,-12.6]]
    const fs=outer(r);for(const f of fs){if(Math.abs(f.n[0]+1)<.1)continue;const [p,q]=[f.at(0),f.at(f.long)],i=f.at(f.long,-1.45),j=f.at(0,-1.45);const O=even(f,3.6).filter(()=>f.long>3).flatMap(u=>port(f,u,-11.9,1.1,.7));k.solid([p,q,i,j],-24,y,{openings:O});quoins(f,-19,y-.2)}
    k.solid(grow(r,-1.3),-24,-12.2);k.using({ink:PAVE,kind:PAVING},()=>k.lid(hole,-12.1))
    // Roofs of the three wings and of the look-out at the tip.
    const q=(x,z,h)=>[x,h,z],a=q(148.4,-16.2,-2.6),b=q(148.4,-1.4,-2.6),c=q(132.6,-16,-3.6),d=q(132.6,-1.6,-3.6),t=q(148.4,-8.6,-.6),u=q(156.4,-8.4,-3)
    k.using({ink:TILE,kind:TILES},()=>{const e=y+.1;o.up(q(132.6,-20.4,e-.4),q(143,-20,e-.4),q(148.4,-16.2,-2.6),c);o.up(q(143,-20,e-.4),q(153.6,-22.3,e-.4),a);o.up(q(153.6,-22.3,e-.4),q(154.6,-13,e-.4),t,a);o.up(q(154.6,-13,e-.4),q(161,-11,e-.4),u,t);o.up(q(161,-11,e-.4),q(161,-5.8,e-.4),u);o.up(q(161,-5.8,e-.4),q(155.2,-3.8,e-.4),t,u);o.up(q(155.2,-3.8,e-.4),q(153.2,6.1,e-.4),b,t);o.up(q(153.2,6.1,e-.4),q(143,3.2,e-.4),b);o.up(q(143,3.2,e-.4),q(132.6,2.6,e-.4),d,b)
      o.up(c,a,q(144,-12.2,-7),q(132.6,-12.2,-7));o.up(d,b,q(144,-5.6,-7),q(132.6,-5.6,-7));o.up(a,t,b,q(144,-5.6,-7),q(144,-12.2,-7))})
    const inn=[S(-12.6,133,144.4),We(144.4,-12.6,-5.2),N(-5.2,133,144.4)];k.using({ink:'#8a7766',kind:WOOD},()=>{for(const f of inn)k.solid([f.at(0),f.at(f.long),f.at(f.long,-.2),f.at(0,-.2)],-12.2,-7,{openings:even(f,2.4).flatMap(v=>win(f,v,-10.6,1.2,1.3,2,{ink:OAK}))});for(const [z0,z1] of [[-19.4,-12.6],[-5.2,1.6]])k.solid([[133,z0],[133.3,z0],[133.3,z1],[133,z1]],-12.2,-8.6)});for(const f of inn)frame(f,-12,-7,{every:2.4,rails:[.86]})
    for(const z of [-13.4,-3.6])m.finial(148.4,-1.6,z,1.8);loose(COPPER,PLAIN,()=>{k.cone(149.4,-8.5,.9,.9,-1,.7,8);k.cone(149.4,-8.5,1.2,.05,.6,2,8)})
  })
}

export const castle=surveyed({
  id:'hautkoenigsbourg',name:['Haut-Kœnigsbourg','Hohkönigsburg'],place:['France','Frankreich'],spot:[7.34397,48.24947],zero:727,survey:200,office:'fr',park:200,reach:200,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  fields:0,soil:{uGrass:'#4c683a',uDry:'#5c7044',uSoil:'#7d6d58',uRock:'#a08a78',uTree:'#3a5230',uPath:'#cbb79f'},
  level:[[[[42.6,-19],[61,-19],[63.4,-14],[63.4,6],[53,8],[41.4,10],[35,15.6],[27,17],[26.4,12],[35,11.4],[35,5],[47,0]],-.6]],
  // The woods come up to the walls. Only a part of the trees is drawn.
  clear:(x,z)=>forest(x,z)||Math.abs(Math.sin(x*12.99+z*78.23)*43758.5)%1<(Math.hypot(x-20,z)>200?.45:.18),woods:[420,.3],
  look:{loose:true,without:[[-80,-90],[80,-90],[80,-30],[-80,-30]],wall:['#d8c3aa',6],trim:'#ddc9b2',windows:{wide:1.1,high:1.5,every:4,story:3.2},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the walls, towers and roofs come from the laser survey of the French mapping agency. Fronts, windows, timber and carving are drawn by hand after photographs. The number and places of the windows, the north side, the fronts of the inner court and the yard of the star bastion are estimates in part. The modern sheds and stairs for visitors are left out, and only some of the trees are drawn.','Gelände, Grundrisse und Höhen der Mauern, Türme und Dächer stammen aus der Laservermessung der französischen Landesvermessung. Fronten, Fenster, Fachwerk und Steinmetzarbeit sind von Hand nach Fotografien gezeichnet. Zahl und Lage der Fenster, die Nordseite, die Fronten des Innenhofs und der Hof des Sternbollwerks sind teils geschätzt. Moderne Hallen und Treppen für Besucher fehlen, und nur ein Teil der Bäume ist gezeichnet.'],
  stages:[[2026,['Today','Heute'],['The castle as Bodo Ebhardt rebuilt it between 1900 and 1908.','Die Burg, wie Bodo Ebhardt sie zwischen 1900 und 1908 wieder aufbaute.']]],
  mini:{view:[[0,10,8],200,24,250],foot:-34},
  home:[[2,12,8],204,16,190],
  sights:[[['Great Bastion','Großes Bollwerk'],[-74,16,14],246,8,85],[['South front and keep','Südfront und Bergfried'],[8,20,8],190,8,95],[['Lower yard','Unterer Hof'],[59,3,-13],176,32,31],[['Inner court','Innenhof'],[6,20,1],180,62,50],[['Star bastion','Sternbollwerk'],[148,-10,-8],100,18,75],[['From above','Von oben'],[20,0,0],180,60,300]],
  story:[['The castle on the ridge above the plain of Alsace is first named in 1147, when it belonged to the Hohenstaufen. In 1462 an alliance of towns destroyed it. From 1479 the counts of Tierstein rebuilt it with thick bastions against cannon. In 1633 Swedish troops besieged and burned it. For more than two hundred years it stood empty.','Die Burg auf dem Bergrücken über der Rheinebene wird 1147 zuerst genannt, damals gehörte sie den Staufern. 1462 zerstörte ein Bündnis von Städten sie. Ab 1479 bauten die Grafen von Tierstein sie mit dicken Bollwerken gegen Kanonen wieder auf. 1633 belagerten schwedische Truppen die Burg und brannten sie nieder. Über zweihundert Jahre stand sie leer.'],
    ['In 1899, when Alsace belonged to the German Empire, the town of Sélestat gave the ruin to Emperor Wilhelm II. The architect Bodo Ebhardt studied what was left and rebuilt the castle from 1900 to 1908 as he believed it had looked in the 15th century. In 1919 it passed to the French state. Since 2007 it has belonged to the region again, today to the European Collectivity of Alsace.','1899, als das Elsass zum Deutschen Reich gehörte, schenkte die Stadt Schlettstadt die Ruine Kaiser Wilhelm II. Der Architekt Bodo Ebhardt untersuchte die Reste und baute die Burg von 1900 bis 1908 so wieder auf, wie sie nach seiner Ansicht im 15. Jahrhundert ausgesehen hatte. 1919 ging sie an den französischen Staat über. Seit 2007 gehört sie wieder der Region, heute der Europäischen Gebietskörperschaft Elsass.']],
  sources:[['Château du Haut-Kœnigsbourg: the castle’s history','https://www.haut-koenigsbourg.fr/en/the-castles-history/'],['Château du Haut-Kœnigsbourg: teaching file (French)','https://www.haut-koenigsbourg.fr/media/bt1hxw3r/chateau-haut-koenigsbourg-dossier-pedagogique-enseignants-fr.pdf'],['Ministère de la Culture, Mérimée PA00084875 (French)','https://pop.culture.gouv.fr/notice/merimee/PA00084875']]
})
