import {inValley} from './valley.js'
import text from './towns/eutin.js'
import {townOf} from './town.js'
import {lakes} from './nordic.js'
import {axes,faces,wings} from './wings.js'
import {carpenter,F,spot} from './timber.js'
import {arc,ASHLAR,BRICK,GLASS,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,TURF,within,WOOD} from './kit.js'

// Drawn by hand after photographs from the ground and the air; plan after OpenStreetMap, x to the east and z to the south. Heights come from three
// cameras solved on aerial photographs with that plan. Heights are metres over the terrace before the garden front; the court lies one metre higher.
const WALL='#a86f5a',STONE='#a08a7c',ROOF='#a8614c',OLD='#8c5647',COPPER='#7fa596',HOOD='#5d6b68',TRIM='#cfc8ba',SASH='#f3f2ec',SHUT='#2f3835',OCHRE='#e3b264',GREEN='#6f9044',HEDGE='#48682f',COBBLE='#9a8f84',GRAVEL='#cdb591',WATERS=-3.6
const P=(x,z)=>[x,z],EAVE=13.7,TOP=18
/** Rows of windows: sill and height, ground floor to top floor. */
const ROWS=[[2.05,2.7],[6.5,2.7],[11.6,1.45]],YARD=[[2.1,2.1],[7.1,2.2],[11.75,1.3]]
/** Outer corners, corners of the court, and the ends of the ridges between them. */
const SW=[-20.8,17.1],SE=[28.6,23.2],NE=[36.8,-22.6],NW=[-22.1,-34.1],ISW=[-12,3.9],ISE=[20.3,8.2],INE=[23.9,-15.3],INW=[-13.4,-22.2],RSW=[-16.7,10.8],RSE=[24.4,15.7],RNE=[30.2,-18.7],RNW=[-17.6,-28.2]
const T=axes(P,[-29.75,-1.1],[-.977,.216]),MOAT=[[-28.6,4.1],[-27.6,18.2],[-24.9,35.1],[3.6,38.1],[31.3,39.6],[44.3,-28.1],[42.9,-29.8],[-.7,-37.8],[-17.2,-40]]

function more(k,ground,p){
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:ROOF,bar:SASH}),{loose,block,arch}=m
  const {item,solid,wall,plane,tube,ridge,bell,vane,band,win}=wings(k,m,P,{wall:WALL,trim:TRIM,tile:ROOF,slate:ROOF,copper:COPPER,casement:SASH,door:'#4a5560',chimney:'#a5604a',kind:BRICK})
  /** A face between two places, looking towards the place `out`; of(t) counts from the first of them. */
  const side=(a,b,out)=>{let f=F(a,b);const right=f.n[0]*(out[0]-a[0])+f.n[1]*(out[1]-a[1])>0;if(!right)f=F(b,a);f.of=t=>right?t:f.long-t;return f}
  const lid=(q,y,ink,kind,low=.5)=>k.using({ink,kind,loose:true},()=>k.solid(q,y-low,y,{under:false}))
  /** A white casement, and its dark louvred shutters folded back on the wall. */
  const light=(f,c,[y,h],{w=1.35,shut=true,kind='rect'}={})=>{
    if(shut)loose(SHUT,WOOD,()=>{for(const e of [-1,1]){const a=c+e*(w/2+.36);block(f,a-.3,a+.3,y-.05,y+h+.05,.08);for(const t of h>2?[.02,.36,.66,.94]:[.03,.9])block(f,a-.3,a+.3,y+h*t,y+h*t+.09,.11,.05)}})
    loose(TRIM,PLAIN,()=>block(f,c-w/2-.08,c+w/2+.08,y-.1,y,.1))
    return win(f,c,y,h,{n:1,w,cross:true,lead:false,frame:false,kind,deep:.16,rail:h>2?.68:.5})
  }
  const row=(f,list,r,o)=>list.flatMap(c=>light(f,f.of?f.of(c):c,r,o))
  const pipe=(f,c,y0=.4,y1=13.3)=>loose('#4d4744',PLAIN,()=>block(f,c-.06,c+.06,y0,y1,.17,.05))
  const eaves=(f,y=EAVE,a=0,b=f.long,ink='#5b4a43')=>loose(ink,PLAIN,()=>{block(f,a,b,y-.45,y-.2,.16);block(f,a-.1,b+.1,y-.2,y-.05,.42)})
  /** Two triangles of roof over four places [x, z, y], for slopes that are not quite flat. */
  const slope=(a,b,c,d,ink=ROOF,kind=TILES)=>{plane([a,b,c],ink,kind);plane([a,c,d],ink,kind)},high=(q,y)=>[...q,y]
  /** Eaves stand out over the wall. */
  const out=(q,o,mid=[4,0])=>{const d=Math.hypot(q[0]-mid[0],q[1]-mid[1]);return [q[0]+(q[0]-mid[0])/d*o,q[1]+(q[1]-mid[1])/d*o]}
  const stack=(x,z,y=TOP-1,h=2.5,a=.55,b=.55)=>{solid('#a5604a',BRICK,[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]],y,y+h);loose('#d8d6d0',PLAIN,()=>k.solid([[x-a-.1,z-b-.1],[x+a+.1,z-b-.1],[x+a+.1,z+b+.1],[x-a-.1,z+b+.1]],y+h-.1,y+h+.12))}
  /** Yellow walls of the court; windows of the first floor and ground floor under small gables. */
  const hat=(f,c,y,w=1.15)=>loose(TRIM,PLAIN,()=>{const q=(a,t)=>spot(f,c+a,.12,y+t);for(const e of [-1,1])k.beam(q(e*(w/2+.42),.06),q(0,.52),.2,.13);block(f,c-w/2-.4,c+w/2+.4,y-.1,y,.12)})
  const yard=(f,tops,mids,lows,more=[])=>{
    const ops=[...row(f,tops,YARD[2],{w:1.15,shut:false}),...row(f,mids,YARD[1],{w:1.15,shut:false}),...row(f,lows,YARD[0],{w:1.15,shut:false}),...more]
    for(const c of mids)hat(f,f.of(c),9.55);for(const c of lows)hat(f,f.of(c),4.45)
    wall(f,0,EAVE,ops,OCHRE,PLASTER);loose('#c4a37a',PLAIN,()=>block(f,0,f.long,.9,1.5,.05));eaves(f,EAVE,0,f.long,'#6b5a48')}
  /** Small window under a round lid of sheet metal in a roof. */
  const bat=(x,z,dx,dz,y)=>{const l=Math.hypot(dx,dz),d=[dx/l,dz/l],s=[-d[1],d[0]],q=(a,b,t)=>[x+s[0]*a+d[0]*b,y+t,z+s[1]*a+d[1]*b],bow=Array.from({length:9},(_,i)=>[Math.cos(i*.3927)*.62,Math.sin(i*.3927)*.75]);loose('#7d8f8a',PLAIN,()=>{for(let i=0;i<8;i++){const [a,t]=bow[i],[c,v]=bow[i+1];k.quad(q(a,.5,t),q(a,-1.6,t),q(c,-1.6,v),q(c,.5,v));k.quad(q(c,.5,v),q(c,-1.6,v),q(a,-1.6,t),q(a,.5,t))}});loose(SASH,PLAIN,()=>{const r=bow.map(([a,t])=>q(a,.42,t));k.polygon(r);k.polygon([...r].reverse())});loose('#39424a',GLASS,()=>{for(const e of [-1,1]){const r=[q(e*.06,.46,.1),q(e*.42,.46,.1),q(e*.36,.46,.42),q(e*.06,.46,.58)];k.polygon(r);k.polygon([...r].reverse())}})}

  item(['Garden wing','Gartenflügel'],['Eleven windows look over the terrace, the moat and the garden, once a baroque garden and since 1790 a park in the English manner.','Elf Fenster blicken über Terrasse, Wassergraben und Garten, einst ein Barockgarten und seit 1790 ein Park nach englischer Art.'],south)
  item(['East wing','Ostflügel'],['The side towards the lake and the lime avenue.','Die Seite zum See und zur Lindenallee.'],east)
  item(['North wing','Nordflügel'],['Uneven rows of windows and patched brickwork show how often this wing was altered.','Ungleiche Fensterreihen und geflicktes Mauerwerk zeigen, wie oft dieser Flügel umgebaut wurde.'],north)
  item(['West wing','Westflügel'],['The entrance side towards the town, left and right of the gate tower.','Die Eingangsseite zur Stadt, links und rechts des Torturms.'],west)
  item(['Gate tower','Torturm'],['The bridge leads through a gate of pale stone into the court. The lantern under its copper dome holds the clock bells.','Die Brücke führt durch ein Tor aus hellem Stein in den Hof. Die Laterne unter der Kupferhaube trägt die Uhrglocken.'],tower)
  item(['Round tower','Runder Turm'],['The south-west corner wears a curved hood of copper.','Die Südwestecke trägt eine geschweifte Haube aus Kupfer.'],round)
  item(['Corner tower in the moat','Eckturm im Wassergraben'],['The oldest looking part: a square block that stands in the water and turns into an octagon under a flat copper roof.','Der altertümlichste Teil: ein eckiger Block im Wasser, der unter einem flachen Kupferdach zum Achteck wird.'],corner)
  item(['Inner court','Innenhof'],['The walls of the court are plastered yellow. Two boxes on columns fill the corners, stone portals lead into the wings.','Die Wände des Hofs sind gelb verputzt. Zwei Erker auf Säulen füllen die Ecken, Steinportale führen in die Flügel.'],court)
  item(['Bridge and moat','Brücke und Wassergraben'],['The moat still runs around the whole palace.','Der Wassergraben umgibt noch immer das ganze Schloss.'],water)
  item(['Garden','Schlossgarten'],['A causeway crosses the moat to the lawns of the park.','Ein Damm führt über den Graben zu den Rasenflächen des Parks.'],garden)

  function south(){
    const f=side([-13.6,16.95],SE,[4,60]),q=[2.4,5,8.1,11.1,14.1,17.4,20.8,25.1,29.7,34.1,38.4],d=f.of(20.8)
    wall(f,-1.5,EAVE,[...row(f,q,ROWS[2]),...row(f,q,ROWS[1]),...row(f,q.filter((_,i)=>i!==6),ROWS[0]),[f.at(d),.55,'round',1.5,3.2,.5,'pane']]);eaves(f);for(const c of [12.6,31.9])pipe(f,f.of(c))
    loose(STONE,PLAIN,()=>block(f,0,f.long,-1.5,.35,.07))
    // The garden door between pilasters.
    loose('#e4e0d6',PLAIN,()=>{for(const e of [-1,1]){block(f,d+e*1.35-.3,d+e*1.35+.3,.5,4.3,.24);block(f,d+e*1.35-.36,d+e*1.35+.36,4.1,4.4,.32)}block(f,d-1.75,d+1.75,4.4,4.9,.3);block(f,d-1.9,d+1.9,4.9,5.1,.5);block(f,d-.05,d+.05,.6,3.3,-.1,-.45);block(f,d-.75,d+.75,2.55,2.67,-.1,-.45);block(f,d-.75,d+.75,.55,1.25,-.12,-.4);arch(f,d,2.2,3,.75,.22,.1,8)});loose('#57615d',PLAIN,()=>block(f,d-1.95,d+1.95,5.1,5.2,.55))
    lid([f.at(d-1.9,0),f.at(d+1.9,0),f.at(d+1.9,2.6),f.at(d-1.9,2.6)],.5,STONE,PAVING,1)
    const e=.45,A=out([-12.5,17.2],e),B=out(SE,e);slope(high(A,EAVE-.1),high(B,EAVE-.1),high(RSE,TOP),high(RSW,TOP));slope(high([ISW[0]+.3,ISW[1]-.4],EAVE-.1),high([ISE[0]-.3,ISE[1]-.4],EAVE-.1),high(RSE,TOP),high(RSW,TOP),OLD);ridge(RSW,RSE,TOP)
    for(const [x,z] of [[-14.5,10.9],[-4.6,11.9],[9.4,13.6]])stack(x,z);for(const [x,z] of [[-6,6.9],[3.5,8],[12.6,9.1]])bat(x,z,.12,-1,15.7)
  }
  function east(){
    const f=side(SE,NE,[90,0]),q=[2.4,5,10.6,13.2,18.6,22.7,26.8,30.4,34.6,39.4,44]
    wall(f,-2.5,EAVE,ROWS.flatMap(r=>row(f,q,r)));eaves(f);for(const c of [7.8,24.7,41.7])pipe(f,f.of(c));loose(STONE,PLAIN,()=>block(f,0,f.long,-2.5,.3,.07))
    const A=out(SE,.45),B=out(NE,.45);slope(high(A,EAVE-.1),high(B,EAVE-.1),high(RNE,TOP),high(RSE,TOP));slope(high([ISE[0]-.4,ISE[1]-.3],EAVE-.1),high([INE[0]-.4,INE[1]+.3],EAVE-.1),high(RNE,TOP),high(RSE,TOP),OLD);ridge(RSE,RNE,TOP);stack(26.1,2.2);stack(28.2,-8.6)
  }
  function north(){
    const f=side(NE,NW,[0,-90]),up=[3,8.2,12.4,15.2,19.6,24.2,28.9,31.9,34.9,38,41.1,44.2],x=(a,b)=>row(f,a,ROWS[0],b)
    wall(f,-2.5,EAVE,[...row(f,up,ROWS[2]),...row(f,up,ROWS[1]),...x([3.1,8.2,12.4,15.2,17.8,20.8]),...light(f,f.of(24.6),[3.2,1.1]),...light(f,f.of(29.9),[2.1,2],{shut:false}),...light(f,f.of(34.7),[2,2],{shut:false}),[f.at(f.of(23.3)),-.35,'rect',1.2,2.4,.4,'door']])
    eaves(f,EAVE,f.of(46.5),f.long);for(const c of [5.6,17,22.3,38.8])pipe(f,f.of(c),-.4);loose(STONE,PLAIN,()=>{block(f,f.of(22.5),f.long,-2.5,.25,.07);block(f,f.of(46),f.of(24.1),-2.5,.15,.07)})
    const A=out(NE,.45),B=out(NW,.1);slope(high(A,EAVE-.1),high(B,EAVE-.1),high(RNW,TOP),high(RNE,TOP));slope(high([INE[0]-.3,INE[1]+.4],EAVE-.1),high([INW[0]+.3,INW[1]+.4],EAVE-.1),high(RNW,TOP),high(RNE,TOP),OLD);ridge(RNW,RNE,TOP)
    for(const [a,b] of [[25.6,-19.6],[12.2,-22.2],[.1,-24.6],[-9.9,-26.6]])stack(a,b)
    // The low house before the wing, with a hipped roof of tiles.
    const a=[-.9,-34.9],b=[-10.9,-35.9],c=[-10.5,-32],d=[0,-29.9],n=side(a,b,[-6,-90]);wall(n,-5,4.9,row(n,[2.9,6.9],[2.5,1.8],{shut:false,w:1.25}));for(const [s,t,o] of [[a,d,[40,-32]],[b,c,[-60,-34]]]){const g=side(s,t,o);wall(g,-5,4.9,s===a?light(g,g.long/2,[2.4,1.7],{shut:false,w:.8}):[])}
    slope([-.4,-35.5,4.8],[-11.4,-36.6,4.8],[-9.3,-31.7,7.4],[-2.6,-30.4,7.4]);plane([[-.4,-35.5,4.8],[.3,-29.8,4.8],[-2.6,-30.4,7.4]]);plane([[-11.4,-36.6,4.8],[-11.1,-32.1,4.8],[-9.3,-31.7,7.4]])
    // Between wing and corner tower the wall steps forward under a roof of copper.
    const g=side([-11.6,-34.7],[-17.5,-35.4],[-14,-90]);wall(g,-5,EAVE,ROWS.flatMap(([y,h],j)=>light(g,g.of(2.2),[j?y:y+.5,j?h:1.6])));eaves(g);const s=side([-9.9,-32],[-11.6,-34.7],[40,-60]);wall(s,-5,EAVE);eaves(s);pipe(g,g.of(.2),-1)
    slope([-9.2,-31.6,EAVE+.2],[-11.3,-35.3,EAVE],[-17.6,-36,EAVE],[-17.6,-31.6,15.5],COPPER,PLAIN)
  }
  function west(){
    const n=side([-22.1,-31.2],[-21.3,-6.5],[-90,0]),up=[4.4,8.3,13.1,17.1,21.4],e=.45
    wall(n,-2,EAVE,[...row(n,up,ROWS[2]),...row(n,up,ROWS[1]),...row(n,[5.2,10,15.1,19.5],ROWS[0])]);eaves(n);pipe(n,n.of(1),0)
    const s=side([-20.95,1.6],[-20.6,17.6],[-90,0]),q=[2.6,5.7,8.4,11.2,14.1];wall(s,-2,EAVE,ROWS.flatMap(r=>row(s,q,r)));eaves(s);pipe(s,s.of(1),0)
    slope([NW[0]-e,NW[1],EAVE-.1],[SW[0]-e,SW[1]+.6,EAVE-.1],high(RSW,TOP),high(RNW,TOP));slope([INW[0]+.4,INW[1]+.3,EAVE-.1],[ISW[0]+.4,ISW[1]-.3,EAVE-.1],high(RSW,TOP),high(RNW,TOP),OLD);slope([SW[0]-e,SW[1]+.6,EAVE-.1],[-12.3,17.6,EAVE-.1],high(RSW,TOP),high(RSW,TOP))
    ridge(RNW,[-17.2,-7],TOP);ridge([-16.9,4],RSW,TOP);stack(-17.4,-20.5);stack(-17.2,-12);bat(-14.4,-17,1,0,15.4)
  }

  function tower(){
    const E=19.2,h=5.33,w=T.W('s',-h,h,0),rows=[[2.4,2.5],[7.7,2.2],[11.6,2.1],[15.9,2]],g=w.of(2.15),q=(a,b,y)=>{const [x,z]=T.P(a,b);return [x,y,z]}
    wall(w,-3.6,E,[...rows.flatMap((r,i)=>row(w,i?[-2.45,2.5]:[-2.45],r)),[w.at(g),1,'round',3.1,4.2,5,'dark']])
    // The gate of pale stone, over it the arms of the bishop.
    loose('#d9d3b8',PLAIN,()=>{for(const e of [-1,1]){block(w,g+e*2.25-.68,g+e*2.25+.68,.9,5.6,.42);block(w,g+e*2.25-.16,g+e*2.25+.16,1.9,4.8,.5);block(w,g+e*2.25-.75,g+e*2.25+.75,.9,1.35,.52)}block(w,g-3,g+3,5.6,6.2,.45);block(w,g-3.1,g+3.1,6.2,6.45,.7);arch(w,g,1,3.65,1.55,.34,.3,12)});loose('#5b615d',PLAIN,()=>k.polygon([spot(w,g-3.2,.8,6.45),spot(w,g+3.2,.8,6.45),spot(w,g+3,0,6.95),spot(w,g-3,0,6.95)]))
    loose('#b39c7f',PLAIN,()=>{const c=w.of(.2);block(w,c-.62,c+.62,7.1,8.7,.16);k.solid(Array.from({length:10},(_,i)=>w.at(c+Math.cos(i*.628)*.75,i<5?.2:.05)),8.6,9.3);block(w,c-.42,c+.42,9.2,9.9,.14);k.cone(...w.at(c,.2),.3,.05,9.9,10.5,8)})
    const N=T.W('e',-12,0,h),S=T.W('w',-12,0,-h),B=T.W('n',-h,h,-12)
    for(const f of [N,S]){const east=f===(T.P(h,0)[1]<T.P(-h,0)[1]?N:S);f.side=east;wall(f,-3.6,E,east?[...row(f,[-1.8,-6.9],rows[3]),...row(f,[-1.8],rows[2]),...row(f,[-1.8,-6.9],rows[1])]:rows.slice(1).flatMap(r=>row(f,[-1.8],r)))}
    wall(B,EAVE-3,E,[],OCHRE,PLASTER)
    // Four gables with grey cornices and a round window or the clock.
    for(const [f,ink,kind] of [[w,WALL,BRICK],[N,WALL,BRICK],[S,WALL,BRICK],[B,OCHRE,PLASTER]]){const l=f.long,c=l/2,tip=E+4.1;wall(f,E,[[-.42,E],[l+.42,E],[c,tip+.2]],[],ink,kind);loose('#8d948f',PLAIN,()=>{block(f,-.4,l+.4,E-.15,E+.25,.4);block(f,-.2,l+.2,E-.45,E-.15,.22);for(const e of [-1,1])k.beam(spot(f,c+e*(l/2+.45),.2,E+.2),spot(f,c,.2,tip+.25),.42,.34)})
      const disc=(r,o,ink,kind=PLAIN)=>loose(ink,kind,()=>k.polygon(Array.from({length:20},(_,i)=>spot(f,c+Math.cos(i*.31416)*r,o,E+1.75+Math.sin(i*.31416)*r))));disc(.86,.05,TRIM);disc(.7,.07,f===w?'#23282a':'#39424a',f===w?PLAIN:GLASS);if(f===w)loose('#d0a848',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236;k.beam(spot(f,c+Math.cos(a)*.5,.1,E+1.75+Math.sin(a)*.5),spot(f,c+Math.cos(a)*.62,.1,E+1.75+Math.sin(a)*.62),.05,.05)}k.beam(spot(f,c,.11,E+1.75),spot(f,c,.11,E+2.3),.05,.05);k.beam(spot(f,c,.11,E+1.75),spot(f,c+.36,.11,E+1.6),.05,.05)});else loose(SASH,PLAIN,()=>{block(f,c-.04,c+.04,E+1.1,E+2.4,.1,.06);block(f,c-.65,c+.65,E+1.71,E+1.79,.1,.06)})}
    k.using({ink:ROOF,kind:TILES,loose:'roof'},()=>{const y=E+.35,t=E+4.45,o=.45,c=[0,-6,t],R=[[-h-o,o],[h+o,o],[h+o,-12-o],[-h-o,-12-o]],M=[[0,o],[h+o,-6],[0,-12-o],[-h-o,-6]];for(let i=0;i<4;i++){const j=(i+1)%4,tri=(a,b,d)=>{const l=[q(...a),q(...b),q(...d)],up=(l[1][2]-l[0][2])*(l[2][0]-l[0][0])-(l[1][0]-l[0][0])*(l[2][2]-l[0][2]);k.polygon(up>0?l:l.reverse())};tri([...R[i],y],[...M[i],t],c);tri([...R[j],y],[...M[i],t],c)}})
    lantern(T.P(0,-6))
    // The box with a roof of sheet copper between tower and court.
    const X=-12.6,b=side([X,-3.6],[X,.9],[20,0]);wall(b,12,17.2,light(b,2.2,[14.4,1.9],{shut:false,w:1.1}),OCHRE,PLASTER);for(const z of [-3.6,.9]){const g=side([X,z],[-17,z],[-14,z*50]);wall(g,12,17.2,[],OCHRE,PLASTER)}slope([X+.4,-4,17.1],[X+.4,1.3,17.1],[-17.6,1.3,18.3],[-17.6,-4,18.3],COPPER,PLAIN)
  }
  function lantern(c){
    const r=(s)=>arc(...c,s,22.5,382.5,8),lad=(ink,draw)=>k.using({ink,kind:PLAIN,loose:true},draw)
    k.using({ink:'#584a41',kind:WOOD,loose:true},()=>{k.solid(r(2.15),21,24);for(const y of [22.6,23.2,23.8])k.solid(r(2.25),y,y+.12);k.solid(r(2.45),24,24.25)})
    lad('#5f5148',()=>{const o=r(1.95);for(let i=0;i<8;i++){const a=o[i],b=o[(i+1)%8];k.beam([a[0],24.2,a[1]],[a[0],28.8,a[1]],.36,.36);k.beam([a[0],25.1,a[1]],[b[0],25.1,b[1]],.1,.12);for(const t of [.25,.5,.75])k.cone(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.06,.06,24.25,25.1,5);for(let j=0;j<6;j++){const g=t=>[a[0]+(b[0]-a[0])*t/6,27.7+Math.sin(t/6*Math.PI)*.75,a[1]+(b[1]-a[1])*t/6];k.beam(g(j),g(j+1),.22,.2)}}k.solid(r(2.2),28.6,29)})
    lad('#6b7466',()=>{k.cone(...c,.72,.5,25.9,26.7,10);k.cone(...c,.5,.14,26.7,27.1,10);k.cone(...c,.08,.08,27,28.6,5)})
    bell(c,[[2.75,29],[2.35,29.35],[2.3,30.1],[2.05,30.9],[1.55,31.6],[.85,32.1],[.42,32.4],[.42,32.8],[.62,33.1],[.25,33.6],[.1,34.6]],HOOD,16);lad('#c9a23c',()=>{k.cone(...c,.05,.26,34.4,34.65,8);k.cone(...c,.26,.05,34.65,34.95,8)});vane(c,34.9,2.2)}

  function round(){
    const c=[-16.9,20.8],n=16,ring=arc(...c,4.12,-11.25,348.75,n),fs=faces(ring),at=b=>Math.round(b/22.5)%16,sash={270:ROWS,180:ROWS,112.5:ROWS}
    const by=fs.map(f=>{const [x,z]=f.at(f.long/2),b=(Math.atan2(x-c[0],c[1]-z)*180/Math.PI+360)%360;return [at(b),f]}),get=i=>by.find(([j])=>j===(i+16)%16)[1]
    const holes=new Map;for(const [b,rows] of Object.entries(sash)){const i=at(+b),f=get(i);holes.set(f,rows.flatMap(r=>light(f,f.long/2,[r[0]+(r[1]>2?0:.2),r[1]],{shut:false,w:1.3})));for(const [y,h] of rows)loose(SHUT,WOOD,()=>{for(const e of [-1,1]){const g=get(i+e),l=g.long,on=Math.hypot(g.at(0)[0]-f.at(f.long/2)[0],g.at(0)[1]-f.at(f.long/2)[1])<1.2;block(g,on?.06:l-.68,on?.68:l-.06,y,y+h,.09)}})}
    for(const f of fs){wall(f,-2,13.3,holes.get(f)||[]);loose(STONE,PLAIN,()=>block(f,0,f.long,-2,.4,.07))}
    // A small balcony before the window towards the town.
    const b=get(12);loose('#4c5450',PLAIN,()=>{block(b,-.25,b.long+.25,6.2,6.4,.75);for(let i=0;i<=8;i++)k.beam(spot(b,-.2+i*(b.long+.4)/8,.7,6.4),spot(b,-.2+i*(b.long+.4)/8,.7,7.3),.05);k.beam(spot(b,-.25,.7,7.3),spot(b,b.long+.25,.7,7.3),.08,.08)})
    loose('#5b4a43',PLAIN,()=>k.solid(arc(...c,4.4,0,360,24),12.9,13.2));bell(c,[[4.95,13.15],[4.2,13.75],[3.55,14.5],[3.3,15.3],[3.36,16.2],[3.15,17.3],[2.55,18.5],[1.6,19.5],[.72,20.2],[.28,21],[.1,22.2]],HOOD,24)
    loose('#4b5755',PLAIN,()=>{for(let i=0;i<24;i++){const a=i*.2618,q=[[4.95,13.2],[4.2,13.8],[3.55,14.55],[3.32,15.35],[3.4,16.2],[3.18,17.35],[2.58,18.55],[1.62,19.55]].map(([r,y])=>[c[0]+Math.cos(a)*r,y,c[1]+Math.sin(a)*r]);for(let j=1;j<q.length;j++)k.beam(q[j-1],q[j],.07,.07)}});loose('#c9a23c',PLAIN,()=>{k.cone(...c,.05,.2,22.1,22.3,8);k.cone(...c,.2,.05,22.3,22.55,8)});vane(c,22.4,1.2)}

  function corner(){
    const q=[[-17.2,-40],[-26.4,-40.5],[-27.2,-31.1],[-17.6,-30.7]],mid=[-22.1,-35.6],B=10.7,U=14.2,fs=q.map((a,i)=>side(a,q[(i+1)%4],[a[0]*2+q[(i+1)%4][0]*2-3*mid[0]*1,a[1]*2+q[(i+1)%4][1]*2-3*mid[1]]))
    const [n,w,s,e]=fs;wall(n,-5,B,[...row(n,[3.2,5.3,7.4],[7.6,2.5],{shut:false,w:1.15}),...light(n,n.of(5),[3.6,1.6],{shut:false,w:1.2})]);wall(w,-5,B,[[w.at(4.6),3,'rect',.6,.8,.4,'dark']]);wall(s,-5,B,light(s,s.of(3),[3.4,1.5]));wall(e,-5,B,light(e,e.of(1.6),[3.2,1.7],{shut:false,w:.7}))
    loose(STONE,RUBBLE,()=>{for(const f of fs)block(f,-.1,f.long+.1,-5,-2.2,.12)})
    // Above it the corners are cut off; small roofs of slate cover what is left of the square.
    const cut=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l]},ring=q.flatMap((a,i)=>[cut(a,q[(i+3)%4],2.7),cut(a,q[(i+1)%4],2.7)]),up=faces(ring)
    for(const f of up){const c=f.long/2,face=[n,w].some(g=>Math.abs(g.n[0]*f.n[0]+g.n[1]*f.n[1]-1)<.01);wall(f,B-.1,U,face?light(f,c,[11.8,1.5]):[]);eaves(f,U+.1,-.1,f.long+.1,'#4b5755')}
    q.forEach((a,i)=>{const l=ring[i*2],r=ring[i*2+1],t=[(l[0]+r[0])/2,(l[1]+r[1])/2],o=[a[0]+(a[0]-mid[0])*.05,a[1]+(a[1]-mid[1])*.05];plane([[...l,B],[...o,B],[...t,12.6]],'#59595c',SLATE);plane([[...r,B],[...o,B],[...t,12.6]],'#59595c',SLATE)})
    const lip=ring.map(p=>[mid[0]+(p[0]-mid[0])*1.13,mid[1]+(p[1]-mid[1])*1.13]);for(let i=0;i<8;i++)plane([[...lip[i],U],[...lip[(i+1)%8],U],[...mid,18.3]],COPPER,PLAIN);loose('#6b9182',PLAIN,()=>{for(let i=0;i<8;i++)for(const t of [0,.25,.5,.75]){const a=lip[i],b=lip[(i+1)%8],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;k.beam([x,U+.05,z],[mid[0],18.33,mid[1]],.07,.07)}});vane(mid,18.3,1.6)
    // Buttresses at the corner in the water.
    for(const [f,c] of [[w,w.of(1)],[w,w.of(3.2)],[n,n.of(8.5)]]){loose(WALL,BRICK,()=>block(f,c-.6,c+.6,-5,2.6,1.3));k.using({ink:'#c0603c',kind:TILES,loose:'roof'},()=>k.polygon([spot(f,c-.75,1.5,2.5),spot(f,c+.75,1.5,2.5),spot(f,c+.75,0,3.8),spot(f,c-.75,0,3.8)]));loose(WALL,PLAIN,()=>{for(const e of [-1,1]){const l=[spot(f,c+e*.6,1.3,2.5),spot(f,c+e*.6,0,2.5),spot(f,c+e*.6,0,3.7)];k.polygon(l);k.polygon([...l].reverse())}})}
  }

  function court(){
    lid([ISW,ISE,INE,INW],1,COBBLE,PAVING,3)
    const s=side(ISW,ISE,[4,-5]),n=side(INW,INE,[4,0]),e=side(INE,ISE,[4,0]),w=side(INW,ISW,[4,0]),door=(f,c,W,h,ink,arms)=>{loose(ink,PLAIN,()=>{for(const q of [-1,1]){block(f,c+q*(W/2+.35)-.3,c+q*(W/2+.35)+.3,1,1+h-.5,.24);block(f,c+q*(W/2+.35)-.36,c+q*(W/2+.35)+.36,h+.3,h+.6,.32)}block(f,c-W/2-.75,c+W/2+.75,h+.6,h+1.1,.3);block(f,c-W/2-.9,c+W/2+.9,h+1.1,h+1.3,.46);arch(f,c,1,1+h-W/2,W/2,.28,.15,8);if(arms){k.solid(Array.from({length:12},(_,i)=>f.at(c+Math.cos(i*.5236)*.9,i<7?.24:.02)),h+1.3,h+2.1);k.cone(...f.at(c,.2),.5,.12,h+2.1,h+2.9,8);for(const q of [-1,1])k.cone(...f.at(c+q*1.2,.25),.26,.08,h+1.3,h+2.2,8)}});return [[f.at(c),1,'round',W,h,.45,'door']]}
    yard(s,[1.9,5.3,8.5,11.3,14.3,18,20.8,23.7,28.3],[5.3,8.5,11.3,14.3,18,20.8,23.7],[5.3,11.3,14.3,18,23.7],[...door(s,s.of(20.8),1.7,2.9,'#a9a6a0'),...door(s,s.of(8.2),1.7,2.9,'#b39c7f',true)])
    yard(n,[1.2,4.6,8.6,13,16.2,21.5,26.4,29.8,33],[1.2,4.6,8.6,13,16.2,21.5,26.4,29.8],[1.2,4.6,13,16.2,26.4],[...door(n,n.of(8.8),1.6,2.8,'#b39c7f'),...door(n,n.of(21.4),1.6,2.8,'#a9a6a0')])
    yard(e,[3.2,6,9.2,13.6,18.6],[6,9.2,13.6],[9.2,13.6],door(e,e.of(6),1.6,2.8,'#b39c7f',true))
    yard(w,[3,6.6,10.2,13.6,24],[3,6.6,10.2,13.6],[3,6.6,10.2],[[w.at(w.of(20.4)),1,'round',3.1,4,4,'dark']]);loose(TRIM,PLAIN,()=>arch(w,w.of(20.4),1,3.45,1.55,.3,.12,12))
    for(const c of [12.9,24.9])pipe(s,s.of(c),1);for(const c of [14.6,24])pipe(n,n.of(c),1)
    // Boxes on columns in three corners of the court, under roofs of copper.
    const erker=(q,to,legs)=>{const mid=q.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]),hi=Y=>q.map(a=>[a[0],a[1],Y]);for(const i of to){const a=q[i],b=q[(i+1)%4],m2=[(a[0]+b[0])/2,(a[1]+b[1])/2],f=side(a,b,[m2[0]*3-mid[0]*2,m2[1]*3-mid[1]*2]);wall(f,5.6,10.9,f.long>4?[f.long*.32,f.long*.72].flatMap(c=>light(f,c,[7,2.4],{shut:false,w:1.2,kind:'round'})):light(f,f.long/2,[7,2.4],{shut:false,w:1,kind:'round'}),OCHRE,PLASTER);band(f,5.6,{h:.25,o:.08,ink:'#c4a37a'});eaves(f,11,0,f.long,'#6b5a48')}
      lid(q,5.65,OCHRE,PLASTER,.25);const c=q.map(a=>[mid[0]+(a[0]-mid[0])*1.1,mid[1]+(a[1]-mid[1])*1.1]);for(let i=0;i<4;i++)plane([[...c[i],10.95],[...c[(i+1)%4],10.95],[...mid,11.8]],COPPER,PLAIN);loose('#c9a071',PLAIN,()=>{for(const [x,z] of legs){k.cone(x,z,.24,.2,1.2,5.2,10);k.solid(arc(x,z,.4,45,405,4),1,1.25);k.solid(arc(x,z,.38,45,405,4),5.15,5.45)}})}
    erker([[12.9,4.7],[20.2,5.9],[20.2,8.2],[12.6,7.2]],[0,3],[[13.3,5.1],[15.6,5.4],[17.9,5.8]]);erker([[16.7,-14],[23.4,-12.9],[23.8,-15.3],[17.1,-16.6]],[0,3],[[17.1,-14.4],[19.3,-14],[21.4,-13.6]]);erker([[-12.2,-1.4],[-8.8,-1.1],[-8.8,4.2],[-12,3.9]],[0,1],[[-9.2,-.8],[-9.2,2.6]])
    // White benches along the walls, and visitors.
    loose('#efeee8',PLAIN,()=>{for(const [f,l] of [[s,[4,14.4,17.2,22.4]],[n,[3,14.6,25]]])for(const c of l){const u=f.of(c);block(f,u-.85,u+.85,1.42,1.5,.75,.3);block(f,u-.85,u+.85,1.62,1.9,.32,.26);for(const t of [-.75,.7])block(f,u+t,u+t+.06,1,1.45,.72,.32)}})
    for(const [x,z,t,c] of [[2,-6,40,'#46607a'],[3,-5.4,220,'#8a3d34'],[-6,-12,120,'#5a5f70'],[13,-2,300,'#b08a3a']])p.person(x,z,t,{coat:c,y:1.02})
  }

  function water(){
    // A foot of field stones where the island meets the water.
    loose(STONE,RUBBLE,()=>{for(let i=0;i<MOAT.length-1;i++){const a=MOAT[i],b=MOAT[i+1],f=side(a,b,[a[0]*2+b[0]*2-12,a[1]*2+b[1]*2]);block(f,-.2,f.long+.2,WATERS-1.2,WATERS+.75,.1,-.45)}})
    // The brick bridge before the gate, on three arches.
    const c=2.15,A=(a,b)=>T.P(a,b),far=17.5;lid([A(c-2.5,.1),A(c+2.5,.1),A(c+2.5,far),A(c-2.5,far)],1,COBBLE,PAVING,.9)
    for(const e of [-1,1]){const f=T.W(e<0?'w':'e',.1,far,c+e*2.5);wall(f,-5,1.05,[3.2,8.3,13.4].map(b=>[f.at(f.of(b)),-4,'round',3.3,3.7,2.4,'dark']));loose('#a9705c',PLAIN,()=>{for(const b of [3.2,8.3,13.4])arch(f,f.of(b),-4,-1.95,1.65,.4,.08,10)});solid(WALL,BRICK,[A(c+e*2.5,.1),A(c+e*2.5,far),A(c+e*2.1,far),A(c+e*2.1,.1)],.9,1.85);loose(STONE,PLAIN,()=>k.solid([A(c+e*2.6,.1),A(c+e*2.6,far+.1),A(c+e*2,far+.1),A(c+e*2,.1)],1.85,2.02));solid(WALL,BRICK,[A(c+e*2.5,far),A(c+e*4.6,far+3),A(c+e*4.2,far+3.2),A(c+e*2.1,far+.2)],.2,1.85)}
    lid([A(c-3,far-.2),A(c+3,far-.2),A(c+4,far+13),A(c-2,far+13)],1.02,COBBLE,PAVING,1);p.person(...A(c-.6,9),200,{coat:'#5a5f70',y:1.02});p.person(...A(c+.4,9.6),190,{coat:'#8a6a4a',y:1.02})
    // The red board of the museum beside the way.
    const [x,z]=A(-5.6,22);loose('#b3252b',PLAIN,()=>k.solid(arc(x,z,1.1,20,380,3),.6,3.8))
    // Lilies on the still water.
    for(let i=0;i<150;i++){const j=Math.floor(k.roll()*8),a=MOAT[j],b=MOAT[j+1],t=k.roll(),l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=1.5+k.roll()*7,s=(a[0]*(b[1]-a[1])-a[1]*(b[0]-a[0])),d=s>0?1:-1,q=[a[0]+(b[0]-a[0])*t+d*(b[1]-a[1])/l*o,a[1]+(b[1]-a[1])*t-d*(b[0]-a[0])/l*o];if(ground(...q)<WATERS-.5)loose('#7f9a4c',PLAIN,()=>k.cone(...q,.3+k.roll()*.35,.1,WATERS+.02,WATERS+.05,7))}
  }

  function garden(){
    // Terrace, steps and causeway in the axis of the garden door.
    lid([[-11,17.3],[28.4,23.5],[28.2,26.2],[-11.4,20]],.06,GRAVEL,PAVING);const x0=4.7,x1=9;for(let i=0;i<7;i++)lid([[x0,23+i*.6],[x1,23+i*.6],[x1,23.7+i*.6],[x0,23.7+i*.6]],.05-i*.2,STONE,PAVING,.4)
    lid([[x0-.3,27],[x1+.3,27],[x1+.3,58],[x0-.3,58]],-1.2,GRAVEL,PAVING,4);loose(HEDGE,TURF,()=>{for(const x of [x0-.8,x1+.3]){k.solid([[x,38],[x+.5,38],[x+.5,56],[x,56]],-1.4,-.5);k.solid([[x,26.5],[x+.5,26.5],[x+.5,31],[x,31]],-1.2,-.2)}});loose('#3d4542',PLAIN,()=>{for(const x of [x0-.2,x1+.2]){k.beam([x,.95,22.8],[x,-.3,27.2],.06,.07);for(let i=0;i<5;i++)k.beam([x,.05-i*.3,22.8+i*1.1],[x,.95-i*.3,22.8+i*1.1],.05)}})
    // Two half round lawns, with gravel around them, below a slope with bushes.
    for(const e of [-1,1]){const c=e<0?x0-1.2:x1+1.2,bow=(r,s)=>[[c,28.4+s],...Array.from({length:13},(_,i)=>{const a=i/12*Math.PI/2;return [c+e*Math.sin(a)*r,28.4+s+(1-Math.cos(a))*(7.6-s*2)]}),[c,36-s]],turn=q=>e<0?q:[...q].reverse();lid(turn(bow(13,0)),-1.12,GRAVEL,PAVING,.4);lid(turn(bow(11.6,.9)),-1.06,GREEN,TURF,.4)}
    const r=k.roll,wood=['#4d6635','#5c7340','#435b2f','#677c46'];for(let i=0;i<120;i++){const x=-10+r()*38;if(x>3.2&&x<10.5)continue;const z=22+x*.15+r()*3.2;p.tree(x,z,{h:.8+r()*1.1,kind:'bush',ink:['#4f6b36','#5e7a3e','#6d5a62','#718a48'][i%4],y:ground(x,z)-.1})}
    lid([[-30,57.5],[31,63],[30.8,65],[-30,59.5]],-1.05,GRAVEL,PAVING);lid(Array.from({length:14},(_,i)=>[6.8-Math.cos(i*.4488)*2.6,66.5+Math.sin(i*.4488)*1.6]),-.7,HEDGE,TURF)
    // The car park of gravel in the north behind its hedge, with old cars of a meeting.
    lid([[-34,-55],[25,-46.5],[29,-62],[8,-76],[-34,-74]],-.62,GRAVEL,PAVING,1);loose(HEDGE,TURF,()=>k.solid([[-34,-53.2],[24,-44.7],[23.8,-43.5],[-34.2,-52]],-1.4,.6));const cars=['#2e3a52','#5f1f24','#2c3230','#8a8f94','#38556a','#3a2c28','#d9d2bf'];for(let i=0;i<13;i++){const x=-30+i*3.6,z=-57.5+(x+34)*.144,q=(a,b)=>[x+a*.97+b*.25,z-b*.97+a*.25],box=(a,b,c,d,y0,y1,ink)=>loose(ink,PLAIN,()=>k.solid([q(a,d),q(b,d),q(b,c),q(a,c)],y0,y1));box(-.8,.8,-2.1,2.1,-.5,.25,cars[i%7]);box(-.65,.65,-1.7,.2,.25,.85,i%3?'#23272c':cars[(i+2)%7]);box(-.5,.5,.2,1.9,.25,.5,cars[i%7])}
    // The avenue of old lime trees between moat and lake, the woods along the shore and the park.
    for(let row=0;row<4;row++)for(let i=0;i<44;i++){const z=-58+i*7+row%2*3.5,x=61+row*6.5-Math.max(0,z+30)*.19,q=[x+r()*1.2,z+r()*1.2];if(ground(...q)<WATERS+.7)continue;p.tree(...q,{h:17+r()*4,ink:wood[Math.floor(r()*4)]})}
    for(let i=0;i<620;i++){const x=-60+r()*170,z=-110+r()*370,y=ground(x,z);if(y<WATERS+.7||houses(x,z)||within(KEEP,x,z)||x>-32+Math.max(0,z-70)*.1&&x<30-Math.max(0,z-60)*.15&&z>56&&z<215||x<-48&&z<66)continue;if(z<-40&&z>-79&&x<33)continue;p.tree(x,z,{h:7+r()*10,ink:wood[Math.floor(r()*4)],kind:r()<.12?'fir':undefined})}
  }
}

const town=townOf(text),built=town.houses.map(h=>{const r=h.rings[0];return [Math.min(...r.map(p=>p[0]))-3,Math.max(...r.map(p=>p[0]))+3,Math.min(...r.map(p=>p[1]))-3,Math.max(...r.map(p=>p[1]))+3]}),houses=(x,z)=>built.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
/** Ground of palace, moat and car park, kept free of the town's streets and trees. */
const KEEP=[[-58,-56],[-36,-80],[14,-80],[40,-58],[56,-38],[38,62],[36,68],[-30,60],[-42,52],[-58,16]]
/** Moat and lake with their islands: a cut at the narrowest place joins both shores to one ring. */
const joined=([a,b])=>{if(!b)return a;let best=[1e9];a.forEach((p,i)=>b.forEach((q,j)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<best[0])best=[d,i,j]}));const [,i,j]=best;return [...a.slice(0,i+1),...b.slice(j),...b.slice(0,j+1),...a.slice(i)]}
const all=town.rivers.map(joined),moat=all.filter(r=>r.some(([x,z])=>Math.hypot(x+36,z+50.4)<2)),shore=lakes(all.filter(r=>!moat.includes(r)),{water:WATERS,deep:2.4,bank:9}),ditch=lakes(moat,{water:WATERS,deep:1.8,bank:3.2}),blend=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return a+(b-a)*t*t*(3-2*t)}
/** The island a little over the garden; outside, the low shore, and the town as the satellite saw it, less the height of its houses. */
function land(x,z,n){
  const isle=within(MOAT,x,z),deep=x<-20?.7:z>27?-1.25:z>22?blend(-.05,-1.25,(z-23)/4):z<-27?-.4:0
  if(isle)return ditch(x,z,x<-20?blend(.7,-.2,(z-6)/12):deep)
  const west=blend(-.75,.9,(-x-20)/22)-(z>58?.4:0),far=blend(west,Math.max(WATERS+1,Math.min(4.5,n-2.2)),(Math.hypot(x,z)-75)/80);return ditch(x,z,shore(x,z,z<-44?Math.min(far,blend(far,-.75,(-z-44)/8)):far))
}
const at=(x,z,y)=>[x,y,z]
export const castle=inValley(text,{river:WATERS,ink:'#3b5a58',ground:'#6f8a4c',near:95,roofs:[['#b0583c',TILES],['#a04f3a',TILES],['#94503d',TILES],['#bd6a48',TILES],['#5c5a5c',SLATE]]},{
  id:'eutin',name:['Eutin Castle','Schloss Eutin'],place:['Eutin, Schleswig-Holstein','Eutin, Schleswig-Holstein'],spot:[10.6203,54.1377],near:95,zero:31,office:'ie',park:160,reach:210,
  look:{wall:[WALL,BRICK],trim:TRIM,roof:[ROOF,TILES],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[215,40],level:[[[[-900,-900],[900,-900],[900,900],[-900,900]],land]],clear:(x,z)=>within(KEEP,x,z)&&!(x<-50&&z>-20),mini:{view:[at(2,2,6),205,28,180],foot:-9},table:[2,0,62,205],more,
  about:['The ground plan follows OpenStreetMap. Heights and windows come from aerial photographs whose cameras were solved with that plan, to about half a metre. The windows of the east wing, the west side of the court and what stands behind its corners are estimated, and so is the ground, for no open survey of it was at hand.','Der Grundriss folgt OpenStreetMap. Höhen und Fenster stammen aus Luftbildern, deren Kameras mit diesem Grundriss berechnet wurden, auf etwa einen halben Meter genau. Die Fenster des Ostflügels, die Westseite des Hofs und seine verdeckten Ecken sind geschätzt, ebenso das Gelände, für das keine offene Vermessung vorlag.'],
  stages:[[2025,['Today','Heute'],['The residence of the prince-bishops of Lübeck, now a museum by the Great Eutin Lake.','Die Residenz der Fürstbischöfe von Lübeck, heute Museum am Großen Eutiner See.']]],
  home:[at(0,0,5),222,26,120],
  sights:[[['Gate tower','Torturm'],at(-29,1,11),250,8,48],[['Garden front','Gartenfront'],at(8,21,7),176,9,56],[['Inner court','Innenhof'],at(4,-4,6),20,34,46],[['Round tower','Runder Turm'],at(-17,21,11),215,10,34],[['Corner tower in the moat','Eckturm im Graben'],at(-22,-36,6),320,12,40],[['Lantern','Laterne'],at(-24,0,27),250,2,22],[['Lake and town','See und Stadt'],at(0,0,0),160,26,330]],
  story:[
    ['The bishops of Lübeck had a manor in Eutin from about 1154. In the 13th century it grew into a castle, and from 1320 it was their home.','Die Bischöfe von Lübeck hatten seit etwa 1154 einen Hof in Eutin. Im 13. Jahrhundert wuchs er zur Burg, und seit 1320 wohnten sie hier.'],
    ['From 1586 the prince-bishops came from the house of Schleswig-Holstein-Gottorf. By about 1640 four wings stood around the court. A fire destroyed large parts in 1689.','Ab 1586 stellte das Haus Schleswig-Holstein-Gottorf die Fürstbischöfe. Um 1640 standen vier Flügel um den Hof. 1689 zerstörte ein Brand große Teile.'],
    ['From 1716 the architect Rudolph Matthias Dallin gave the palace its baroque shape. When the dukes of Oldenburg moved their court away in 1803, Eutin became a summer residence.','Ab 1716 gab der Baumeister Rudolph Matthias Dallin dem Schloss seine barocke Gestalt. Als die Herzöge von Oldenburg 1803 ihren Hof verlegten, wurde Eutin Sommerresidenz.'],
    ['After the Second World War refugees lived here. The ducal family gave the palace to a foundation in 1992, and since 2006 it has been open as a museum.','Nach dem Zweiten Weltkrieg wohnten hier Flüchtlinge. 1992 gab die herzogliche Familie das Schloss an eine Stiftung, seit 2006 ist es als Museum geöffnet.']],
  sources:[['Stiftung Schloss Eutin: Schloss','https://www.schloss-eutin.de/schloss-gaerten/schloss/'],['Stiftung Schloss Eutin: Schlossgarten','https://www.schloss-eutin.de/schloss-gaerten/schlossgarten/'],['Alle Burgen: Eutin','https://www.alleburgen.de/bd.php?id=27502']]
})
