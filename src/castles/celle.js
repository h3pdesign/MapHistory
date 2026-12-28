import {PAVED,SIDE,pave,surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,DARK,IRON,PLAIN,PLASTER,TILES} from './kit.js'

// Drawn by hand after photographs, since the official 3D model shows the castle as one block. Outline: the survey of Lower Saxony;
// roofs, dormers and domes: its surface model of one metre. Heights are metres over 30; the court lies at 11.6, the lawn at 11.
const WHITE='#f3eee4',OCHRE='#dca685',TILE='#b26a55',COPPER='#9fb3a5',DEEP='#7b8983',LEAD='#4c5550',BROWN='#4a3a33',LIGHT='#6b5a50'
// Corners of the outer walls: south-west and south-east ends of the south front, bend and ends of the east front, tower in the north-east.
const S0=[-16,40.1],S1=[22.4,31.6],S2=[32.68,29.36],E0=[31.8,18.1],K=[26.7,-3.5],E1=[18.2,-28.4],T=[[19,-28.7],[20.7,-33.1],[19.1,-37.7],[14.9,-40.3]],N1=[-26.9,-25.8],N2=[-27.7,-22],W0=[-30.9,-5.6],W1=[-18,29.5]
// Corners of the court, and the ends of the east wing's own wall behind the stone gallery.
const CNW=[-21.8,-10.9],CSW=[-7.9,26.7],CNE=[2.7,-20.9],CSE=[14.6,21.9],M0=[6.6,-21.5],M1=[17.9,19.7]
const SE=[31.7,23.8],SW=[-15.2,34.5],NW=[-32.4,-11.2],STAIR=[8.6,2]
const P=([x,z],y)=>[x,y,z],on=([x,z],r,a)=>[x+Math.sin(a/57.2958)*r,z-Math.cos(a/57.2958)*r],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
/** The corners of a tower at the bearings given, so that its walls look outwards. */
const corners=(c,r,list)=>[...list].sort((a,b)=>b-a).map(a=>on(c,r,a)),eight=turn=>Array.from({length:8},(_,i)=>turn+i*45)

/** Drives, paths and yards, read off the aerial picture, in which trees and shadows hide half of them: pixels of a tenth of a metre. */
function ways(data){
  const at=([x,y])=>[(x-756)/10,(y-745)/10],lawn=(x,z)=>((x-55.8)/17.8)**2+((z+13.6)/26)**2<1,cell=v=>Math.floor((v/SIDE+.5)*PAVED),paved=data.around?.paved
  if(paved)for(let r=cell(-74);r<cell(74);r++)paved.fill(0,r*PAVED+cell(-75),r*PAVED+cell(74))
  const yard=(list,keep)=>pave(data,list.map(at),keep),way=(w,list)=>{for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*w*5,(a[0]-b[0])/l*w*5],e=[(b[0]-a[0])/l*w*3,(b[1]-a[1])/l*w*3];pave(data,[[a[0]+n[0]-e[0],a[1]+n[1]-e[1]],[b[0]+n[0]+e[0],b[1]+n[1]+e[1]],[b[0]-n[0]+e[0],b[1]-n[1]+e[1]],[a[0]-n[0]-e[0],a[1]-n[1]-e[1]]].map(at))}}
  yard([[915,480],[940,400],[1040,350],[1085,320],[1170,310],[1310,285],[1430,320],[1500,390],[1500,820],[1430,890],[1310,960],[1270,1010],[1150,980],[1030,940]],lawn)
  yard([[400,560],[480,480],[610,380],[620,300],[690,215],[870,215],[905,340],[960,400],[960,480],[760,640],[430,680],[300,575]],(x,z)=>x>-10&&x<0&&z>-49.5&&z<-42)
  yard([[300,570],[420,680],[620,1060],[500,1090],[440,1030],[370,820]]);yard([[530,640],[780,540],[940,960],[670,1010]])
  way(4,[[1290,930],[1285,1120],[1180,1165],[1000,1190],[850,1215],[700,1255],[500,1285],[440,1225],[330,1020],[230,780],[155,620],[150,540],[230,460],[340,380],[480,310],[600,280],[700,205]]);way(3,[[850,1105],[855,1215]])
  way(4.5,[[850,200],[960,215],[1040,270],[1100,340]]);way(3,[[0,110],[130,55],[250,18],[400,10],[520,85],[660,180]]);way(2.4,[[0,920],[60,1120],[130,1300],[215,1500]]);way(3,[[1300,1120],[1350,1250],[1355,1400],[1290,1495]])
}

function more(k,ground,p,data){
  ways(data)
  const m=carpenter(k,{stone:WHITE,trim:OCHRE,roof:TILE}),{loose,block,arch}=m,{u,item,wall,roof,sides}=scrollwork(k,m,ground,{wall:WHITE,trim:OCHRE,tile:TILE})
  const trim=draw=>loose(OCHRE,PLAIN,draw),line=(f,y,h=.2,o=.09,a=0,b=f.long)=>trim(()=>block(f,a,b,y,y+h,o))
  const cornice=(f,y,a=0,b=f.long)=>{trim(()=>{block(f,a-.05,b+.05,y-.62,y-.34,.12);block(f,a-.12,b+.12,y-.34,y-.06,.32)});loose('#5a5048',IRON,()=>block(f,a-.15,b+.15,y-.06,y+.08,.46))}
  /** A window: an ochre frame, brown casements, and above it a pointed or a curved pediment on small scrolls. */
  const win=(f,c,y,w=1.2,h=2.4,{kind='rect',hood,bars=[2,4],rim=.24,back='pane'}={})=>{
    const a=w/2,e=a+rim,top=y+h
    trim(()=>{
      if(kind==='round'){arch(f,c,y,top-a,a,rim,.08,8);block(f,c-e-.06,c-a,top-a-.1,top-a+.08,.13);block(f,c+a,c+e+.06,top-a-.1,top-a+.08,.13);block(f,c-.12,c+.12,top-.02,top+.3,.16)}
      else{for(const s of [-1,1])block(f,c+s*(a+rim/2)-rim/2,c+s*(a+rim/2)+rim/2,y,top,.08);block(f,c-e,c+e,top,top+rim,.08)}
      block(f,c-e-.05,c+e+.05,y-.2,y,.12)
      if(!hood)return
      const b=top+(kind==='round'?.3:.24),o=e+.3,n=hood==='arc'?6:2,rise=hood==='arc'?.5:.62,at=i=>{const t=i/n*2-1;return spot(f,c+o*t,.2,b+.34+rise*(hood==='arc'?1-t*t:1-Math.abs(t)))}
      for(const s of [-1,1]){block(f,c+s*(e+.1)-.12,c+s*(e+.1)+.12,b-.95,b,.2,-.05,.08);block(f,c+s*(e+.05)-.08,c+s*(e+.05)+.08,b-1.3,b-.95,.1)}
      block(f,c-e-.12,c+e+.12,b,b+.2,.18);block(f,c-o,c+o,b+.2,b+.36,.36)
      const back_=Array.from({length:n+1},(_,i)=>{const t=1-i/n*2;return spot(f,c+o*t,.1,b+.34+rise*(hood==='arc'?1-t*t:1-Math.abs(t)))});k.polygon(n===2?[spot(f,c-o,.1,b+.34),spot(f,c+o,.1,b+.34),spot(f,c,.1,b+.34+rise)]:[...back_])
      for(let i=0;i<n;i++)k.beam(at(i),at(i+1),.42,.16)
    })
    return m.lights(f,c,y,{n:1,w,h,kind,deep:.3,back,sill:false,over:false,bars:bars&&back==='pane'?[...bars,LIGHT]:undefined})
  }
  /** One axis of the palace fronts: from the ground up a pointed, a curved and a pointed pediment, then the small window under the eaves. */
  const axis=(f,c,{low=13.5,h=2.3,door,attic=true}={})=>[
    ...low?win(f,c,low,1.2,h,{hood:'tri'}):[],...win(f,c,18.7,1.2,2.55,{hood:'arc'}),...win(f,c,23.7,1.2,2.85,{kind:'round',hood:'tri'}),...attic?win(f,c,28.75,1.1,1,{bars:[2,2],rim:.2}):[],
    ...door?win(f,c,ground(...f.at(c,.6))-.05,1.5,2.7,{kind:'round',back:'door'}):[]]
  /** The two windows side by side of a staircase, each half a storey off. */
  const flight=(f,c)=>[-1.35,1.35].flatMap(s=>{trim(()=>{block(f,c+s-.72,c+s+.72,28.35,30.2,.1);arch(f,c+s,28.9,29.3,.34,.16,.22,8);block(f,c+s-.5,c+s+.5,28.45,28.7,.24)});return [...win(f,c+s,14.5,1.15,3.2,{kind:'round',hood:'tri'}),...win(f,c+s,19.9,1.15,3.2,{kind:'round',hood:'tri'}),...win(f,c+s,25.3,1.1,2.4)]})
  const palace=(f,list,{pair,skip=[],...o}={})=>{line(f,23.45,.2);line(f,28.35,.22);cornice(f,31);wall(f,31,[...list.flatMap((c,i)=>axis(f,c,{...o,...o.own?.[i]})),...pair!==undefined?flight(f,pair):[]])}
  const pipe=(f,c,y1=30.6,y0=ground(...f.at(c,.3)))=>loose('#3d3a37',IRON,()=>{const [x,z]=f.at(c,.16);k.cone(x,z,.07,.07,y0,y1,6);k.cone(x,z,.09,.17,y1-.35,y1,6)})
  /** A flat arch of ochre over a white half circle, as on every gable here: the bow of radius r on y. */
  const bow=(f,c,y,r,h=r,o=0)=>trim(()=>{const n=10,q=(t,s,v)=>spot(f,c+Math.cos(t)*(r+s),v,y+Math.sin(t)*(h+s));for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI;k.quad(q(a,.08,o+.12),q(b,.08,o+.12),q(b,-.16,o+.12),q(a,-.16,o+.12));k.quad(q(b,.08,o+.12),q(a,.08,o+.12),q(a,.08,o-.42),q(b,.08,o-.42));k.quad(q(a,-.16,o+.12),q(b,-.16,o+.12),q(b,-.16,o),q(a,-.16,o))}})
  const curve=(c,y,r,h,from,to,n=8)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [c+Math.cos(a)*r,y+Math.sin(a)*h]})
  const copper=(list,ink=COPPER)=>u({ink,kind:PLAIN,loose:'roof'},()=>{for(const q of list){const [a,b,c]=q,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0;k.polygon(up?q:[...q].reverse())}})
  /** A tall dormer on the edge of a wall: two windows, two bows above them and a small third one on top. */
  const zwerch=(f,c,w=4.5,{base=25.5,sill=1.35,mid=3.85,box=6.3,ridge=6.75,run=[2.7,4.7],ink=TILE,lights=true,wh=[1,1.75]}={})=>{
    const a=w/2,r=w/4,b=Math.min(.78,r*.72),g=Math.acos((b-r)/r),y=base+mid,t=base+box,ring=[[c-a,base],[c+a,base],...curve(c+r,y,r,r*.95,0,g),...curve(c,t,b,b,0,Math.PI),...curve(c-r,y,r,r*.95,Math.PI-g,Math.PI)]
    const ops=[...lights?[-1,1].flatMap(s=>win(f,c+s*r*.98,base+sill,...wh,{kind:'segment',rim:.15,bars:[2,3]})):[],...win(f,c,y+r*.95+.32,.55,.65,{rim:.1,bars:[2,2]})]
    u({ink:WHITE,kind:PLASTER},()=>{front(k,f,ring,ops);const back=F(f.at(f.long,-.35),f.at(0,-.35));front(k,back,[...ring].reverse().map(([v,h])=>[f.long-v,h]))
      for(const s of [-1,1]){const q=[spot(f,c+s*a,0,base),spot(f,c+s*a,0,y),spot(f,c+s*a,-run[0]-.3,y),spot(f,c+s*a,-.2,base)];k.polygon(s>0?q.reverse():q)}})
    trim(()=>{for(const s of [-1,0,1])block(f,c+s*(a-.12)-.12,c+s*(a-.12)+.12,base,y+(s?.1:r*.5),.09);for(const h of [base+.05,base+sill-.32,y-.12])block(f,c-a,c+a,h,h+.18,.11);for(const s of [-1,1])block(f,c+s*(b-.07)-.07,c+s*(b-.07)+.07,y+r*.9,t,.09);block(f,c-b-.08,c+b+.08,t-.08,t+.08,.14)})
    for(const s of [-1,1])bow(f,c+s*r,y,r,r*.95);bow(f,c,t,b)
    const top=base+ridge;(ink===COPPER?copper:roof)([-1,1].map(s=>{const q=[spot(f,c+s*(a+.08),-.3,y-.05),spot(f,c+s*(a+.08),-run[0],y-.05),spot(f,c,-run[1],top),spot(f,c,-.3,top)];return q}),ink)
  }
  /** A dome over the corners at the bearings given: list [reach, height], with ribs, a knob and what stands on it. */
  const dome=(c,turns,list,ink=COPPER)=>{
    const ring=([r,y])=>turns.map(a=>P(on(c,r,a),y)),n=turns.length,rows=list.map(ring)
    u({ink,kind:PLAIN,loose:'roof'},()=>{for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){const h=(j+1)%n;k.quad(rows[i-1][h],rows[i-1][j],rows[i][j],rows[i][h])}})
    loose(ink,PLAIN,()=>{for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){k.beam(rows[i-1][j],rows[i][j],.14,.1);const h=(j+1)%n;for(let s=1;s<4;s++){const q=r=>r[j].map((v,d)=>v+(r[h][d]-v)*s/4);k.beam(q(rows[i-1]),q(rows[i]),.05,.06)}}})
  }
  const ball=([x,z],y,h=1.5,ink=COPPER)=>loose(ink,PLAIN,()=>{k.cone(x,z,.45,.16,y-.2,y+h*.25,10);k.cone(x,z,.16,.1,y+h*.25,y+h*.4,8);const r=h*.24,c=y+h*.4+r;for(let i=0;i<6;i++){const a=(i/6-.5)*Math.PI,b=((i+1)/6-.5)*Math.PI;k.cone(x,z,Math.max(.01,Math.cos(a)*r),Math.max(.01,Math.cos(b)*r),c+Math.sin(a)*r,c+Math.sin(b)*r,12)}k.cone(x,z,.05,.01,c+r,c+r+h*.3,5)})
  /** The iron flower on the older domes. */
  const flower=([x,z],y,h=2.9)=>loose('#3c4744',IRON,()=>{k.cone(x,z,.5,.2,y-.2,y+.45,8);k.cone(x,z,.2,.11,y+.45,y+h*.8,8);for(const a of [0,90,180,270]){const q=on([x,z],.55,a);k.beam([x,y+h*.78,z],[q[0],y+h*.84,q[1]],.07);for(const [s,t] of [[.28,0],[-.28,0],[0,.28],[0,-.28],[.2,.2],[-.2,.2]]){const d=on([0,0],1,a);k.beam([q[0],y+h*.88,q[1]],[q[0]+d[1]*s*.8,y+h*.88+t*.8,q[1]-d[0]*s*.8],.05)}}k.cone(x,z,.1,.02,y+h*.8,y+h,6)})
  const slab=(a,b,y0,y1,w=.75,open=false)=>{const f=F(a,b),ring=[f.at(0,w/2),f.at(f.long,w/2),f.at(f.long,-w/2),f.at(0,-w/2)];u({ink:WHITE,kind:PLASTER,loose:'roof'},()=>k.solid(ring,y0,y1));if(open)loose('#3a3532',DARK,()=>{for(const g of [f,F(b,a)])for(let q=.35;q<f.long-.5;q+=.75)block(g,q,q+.42,y1-.75,y1-.2,w/2+.015,w/2)});loose('#9d5744',TILES,()=>k.solid([f.at(-.1,w/2+.12),f.at(f.long+.1,w/2+.12),f.at(f.long+.1,-w/2-.12),f.at(-.1,-w/2-.12)],y1,y1+.16))}
  const stack=([x,z],y0,y1,s=.75,turn=60)=>{u({ink:WHITE,kind:PLASTER,loose:'roof'},()=>k.solid(arc(x,z,s,turn,turn+360,4).reverse(),y0,y1));trim(()=>k.solid(arc(x,z,s*1.16,turn,turn+360,4).reverse(),y1-.16,y1+.06))}
  /** A sandstone portal: an arch between two columns, a frieze, and scrolls with a crown on top. */
  const portal=(f,c,foot,{w=2.7,h=4.6,half=2.75,top=6.1,crest=true}={})=>{
    trim(()=>{
      for(const s of [-1,1]){block(f,c+s*(half-.35)-.5,c+s*(half-.35)+.5,foot-.1,foot+1.3,.75);block(f,c+s*(half-.35)-.38,c+s*(half-.35)+.38,foot+1.3,foot+1.45,.68);const [x,z]=f.at(c+s*(half-.35),.38);k.cone(x,z,.3,.34,foot+1.45,foot+2.4,10);k.cone(x,z,.34,.25,foot+2.4,foot+top-1.1,10);k.cone(x,z,.25,.38,foot+top-1.1,foot+top-.75,10)}
      arch(f,c,foot,foot+h-w/2,w/2,.42,.22,12);block(f,c-.2,c+.2,foot+h-.05,foot+top-.7,.42)
      for(const s of [-1,1]){block(f,c+s*(w/2+.42)+(s>0?0:-(half-.85-w/2-.42)),c+s*(w/2+.42)+(s>0?half-.85-w/2-.42:0),foot,foot+top-.75,.1);block(f,c+s*(w/2+.2)-.32,c+s*(w/2+.2)+.32,foot+h-w/2-.2,foot+h-w/2,.36)}
      block(f,c-w/2-.5,c+w/2+.5,foot+h+.4,foot+top-.75,.1);block(f,c-half-.05,c+half+.05,foot+top-.75,foot+top-.2,.5);block(f,c-half-.2,c+half+.2,foot+top-.2,foot+top,.8)
      if(!crest)return
      const y=foot+top;for(const s of [-1,1]){const [x,z]=f.at(c+s*(half-.25),.35);k.cone(x,z,.24,.1,y,y+.3,8);k.cone(x,z,.1,.26,y+.3,y+.5,8);k.cone(x,z,.26,.02,y+.5,y+1,8)
        for(const [d,e,r] of [[1.75,.35,.36],[1.15,.55,.45],[.95,1.15,.34]])arch(f,c+s*d,y+e,y+e,r*.55,r*.45,.4,10,0,360)}
      k.solid([f.at(c-.8,.3),f.at(c+.8,.3),f.at(c+.8,-.05),f.at(c-.8,-.05)],y,y+1.5);block(f,c-.5,c+.5,y+.25,y+1.25,.42);block(f,c-.95,c+.95,y+1.5,y+1.65,.38);const [x,z]=f.at(c,.15);k.cone(x,z,.36,.5,y+1.65,y+1.95,8);k.cone(x,z,.5,.12,y+1.95,y+2.4,8);k.cone(x,z,.12,.12,y+2.4,y+2.6,6)
    })
    return [[f.at(c),foot,'round',w,h,.9,'door']]
  }

  item(['East wing','Ostflügel'],['The Renaissance front towards the town: a row of tall dormers with round gables, a stair tower and two portals. The ducal state rooms lie in this wing, today part of the Residence Museum.','Die Renaissancefront zur Stadt: eine Reihe hoher Zwerchhäuser mit runden Giebeln, ein Treppenturm und zwei Portale. In diesem Flügel liegen Staatsgemächer der Herzöge, heute Teil des Residenzmuseums.'],east)
  item(['Chapel tower','Kapellenturm'],['The palace chapel lies behind the pointed windows. It was consecrated in 1485 and decorated under Duke William the Younger from 1565, with paintings by Marten de Vos and his workshop.','Hinter den Spitzbogenfenstern liegt die Schlosskapelle. Sie wurde 1485 geweiht und unter Herzog Wilhelm dem Jüngeren ab 1565 ausgestattet, mit Gemälden von Marten de Vos und seiner Werkstatt.'],chapel)
  item(['North-east tower','Nordostturm'],['Its walls have five sides under a tiled roof, with the framed windows of the time of Duke George William.','Seine Mauern haben fünf Seiten unter einem Ziegeldach und die gerahmten Fenster aus der Zeit Herzog Georg Wilhelms.'],corner)
  item(['North wing','Nordflügel'],['Behind these walls lies the palace theatre, built from about 1670 to 1675 where the old keep had stood. It is still played in.','Hinter diesen Mauern liegt das Schlosstheater, gebaut um 1670 bis 1675 an der Stelle des alten Bergfrieds. Es wird noch heute bespielt.'],north)
  item(['West wing','Westflügel'],['The clock turret sits astride the roof, with a dial towards the court and one towards the park.','Der Uhrturm sitzt quer auf dem Dach, mit einem Zifferblatt zum Hof und einem zum Park.'],west)
  item(['South wing','Südflügel'],['Rows of windows with pointed and curved pediments after Venetian models, from the rebuilding under Duke George William after 1665.','Fensterreihen mit spitzen und runden Giebeln nach venezianischem Vorbild, vom Umbau unter Herzog Georg Wilhelm nach 1665.'],south)
  item(['Domed towers','Kuppeltürme'],['The two western towers have eight sides, a ring of oval windows and a copper dome.','Die beiden westlichen Türme haben acht Seiten, einen Kranz ovaler Fenster und eine Kupferkuppel.'],domes)
  item(['Stair tower in the court','Treppenturm im Hof'],['The main staircase was rebuilt by the court architect Laves in 1839 and 1840. Gang and tower wear the round gables of the east wing.','Das Haupttreppenhaus baute der Hofbaumeister Laves 1839 und 1840 um. Gang und Turm tragen die runden Giebel des Ostflügels.'],court)

  function east(){
    const A=F(E0,K),B=F(K,E1),n=22.2,M=F(M0,M1),I=F(CNE,CSE)
    const big=[1.2,1.95],mid=[1.25,2.4],foot=11
    const cage=(f,c)=>{loose('#4a4340',IRON,()=>{for(let i=-3;i<4;i++)block(f,c+i*.2-.02,c+i*.2+.02,12.45,14.2,.34,.3);for(const y of [12.7,13.3,13.9])block(f,c-.7,c+.7,y,y+.05,.34,.3)});return win(f,c,12.65,1,1.35,{bars:[2,2],rim:.2})}
    const upper=(f,list)=>list.flatMap(c=>win(f,c,22.2,1.3,2.3,{rim:.2})),middle=(f,list)=>list.flatMap(c=>win(f,c,16.75,1.3,2.75,{kind:'segment',rim:.2}))
    wall(A,25.5,[...upper(A,[3.1,6.6,11.9,17.9]),...middle(A,[8.8,14.1,18.7]),...[7.5,11.8,14.5,18.7].flatMap(c=>cage(A,c)),...portal(A,3.4,foot)])
    wall(B,25.5,[...upper(B,[5.4,11.1,16.5,23].map(c=>c)),...middle(B,[5.4,9.8,16.5]),...[4.2,6.9,10.1,16.5].flatMap(c=>cage(B,c)),...portal(B,23,foot)]);cornice(A,25.5);cornice(B,25.5);pipe(A,.3,25);pipe(A,19.2,25);pipe(B,3.2,25)
    for(const c of [2.3,7.4,12.7])zwerch(A,c);for(const [c,w] of [[6.6,4.5],[12.6,5.1],[17.4,4.3],[22.4,4.4]])zwerch(B,c,w)
    centre(A,20.5)
    // The wall behind the stone gallery, with its own dormers; the tower in the middle covers a part.
    wall(M,25.5,[2.3,6.8,11.2,26.2,31.6,37.2].flatMap(c=>win(M,c,21.7,1.3,1.6,{rim:.18,bars:[2,2]})),{y0:14});cornice(M,25.5)
    for(const c of [2.4,6.8,11.4,26,31.4,37.1,40.6-.2])zwerch(M,c,c>40?3.6:4.2)
    const R0=[12.3,-25.2],RK=[19.2,-3.3],R1=[26.9,22.2],MK=mix(M0,M1,.45),e=25.35,t=36.1,o=(f,v)=>f.at(v,-.1)
    roof([[P(o(A,0),e),P(o(A,A.long),e),P(RK,t),P(R1,t)],[P(o(B,0),e),P(o(B,B.long),e),P(R0,t),P(RK,t)],[P(M0,e),P(MK,e),P(RK,t),P(R0,t)],[P(MK,e),P(M1,e),P(R1,t),P(RK,t)]])
    u({ink:WHITE,kind:PLASTER,loose:'roof'},()=>k.polygon([P(M1,e),P(E0,e),P(R1,t-.05)]))
    loose('#9d5744',TILES,()=>{k.beam(P(R0,t+.05),P(RK,t+.05),.34,.2);k.beam(P(RK,t+.05),P(R1,t+.05),.34,.2)})
    slab([9.7,-24.5],[16.1,-27.6],24,36.7)
    // The stone gallery along the court: arched windows below, above them windows under bows between small points.
    const half=f=>{const L=f.long,list=[3,7,10.8,14.4],put=c=>f===half.n?c:L-c,ops=[]
      list.forEach((c,i)=>{const q=put(c);if(i)ops.push(...win(f,q,12.75,1.3,2.8,{kind:'round',rim:.3,bars:[2,5]}));ops.push(...win(f,q,18.55,1.35,2.15,{kind:'segment',rim:.18,bars:[2,4]}))
        u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[q-.85,21.5],[q+.85,21.5],...curve(q,21.65,.85,.8,0,Math.PI)]));bow(f,q,21.65,.85,.8);trim(()=>{for(const s of [-1,1]){block(f,q+s*.95-.09,q+s*.95+.09,17.9,22.35,.12);const [x,z]=f.at(q+s*.95,.02);k.cone(x,z,.17,.17,22.35,22.45,4);k.cone(x,z,.15,.01,22.45,22.9,4)}block(f,q-.95,q+.95,21,21.15,.11)})})
      ops.push(...portal(f,put(3),11.6,{w:2.7,h:4.4,half:2.5,top:6.2,crest:false}));wall(f,21.55,ops);line(f,17.55,.3,.2);line(f,12.4,.12,.08);trim(()=>block(f,0,L,11.2,11.95,.1));loose('#5a5048',IRON,()=>block(f,-.05,L+.05,21.5,21.62,.18));pipe(f,put(.35),21.3)}
    half.n=I.part(0,19);half(half.n);half(I.part(28.4,I.long))
    copper([[P(CNE,21.6),P(CSE,21.6),P(M1,22.1),P(M0,22.1)]],'#9a9f97')
    stair()
  }
  /** The great gable in the middle of the front, in four steps. */
  function centre(f,c){
    const list=[[4.6,25.5,30.7],[4.5,30.7,33.4],[2.75,33.4,36.2],[1,36.2,37.6]],l=[],r=[]
    list.forEach(([w,,y1],i)=>{const n=list[i+1],b=n?(w-n[0])/2:0,s=n&&b>.3?b:0;r.push([c+w,y1]);l.unshift([c-w,y1]);if(s){r.push(...curve(c+w-s,y1,s,s,0,Math.PI).slice(1));l.unshift(...curve(c-w+s,y1,s,s,0,Math.PI).slice(0,-1))}else if(n){r.push([c+n[0],y1]);l.unshift([c-n[0],y1])}})
    const top=curve(c,37.6,1,1,0,Math.PI).slice(1,-1),ring=[[c-4.6,25.5],[c+4.6,25.5],...r,...top,...l].filter((q,i,a)=>{const b=a[(i+a.length-1)%a.length];return Math.hypot(q[0]-b[0],q[1]-b[1])>.02})
    const ops=[...[-3.75,-1.9,1.9,3.75].flatMap(s=>win(f,c+s,26.7,1.05,2.6,{rim:.16})),...[-1.9,1.9].flatMap(s=>win(f,c+s,31.4,1.05,1.5,{kind:'segment',rim:.14,bars:[2,3]})),...[-1.65,1.65].flatMap(s=>win(f,c+s,34.1,.7,1.3,{rim:.12,bars:[2,2]})),...win(f,c,34.1,1.1,1.5,{kind:'segment',rim:.14,bars:[2,2]})]
    u({ink:WHITE,kind:PLASTER},()=>{front(k,f,ring,ops);front(k,F(f.at(f.long,-.5),f.at(0,-.5)),[...ring].reverse().map(([v,y])=>[f.long-v,y]));for(const s of [-1,1]){const q=[spot(f,c+s*4.6,0,25.5),spot(f,c+s*4.6,0,30.7),spot(f,c+s*4.6,-3.7,30.7),spot(f,c+s*4.6,-.2,25.5)];k.polygon(s>0?q.reverse():q)}})
    trim(()=>{for(const [w,y0,y1] of list){block(f,c-w-.06,c+w+.06,y1-.2,y1+.02,.15);for(const s of [-1,1])block(f,c+s*(w-.13)-.13,c+s*(w-.13)+.13,y0,y1-.2,.09)}for(const y of [26.2,29.6])block(f,c-4.6,c+4.6,y,y+.18,.11);for(const s of [-2.8,-1,1,2.8])block(f,c+s-.11,c+s+.11,26.2,30.5,.08)})
    for(const s of [-1,1]){bow(f,c+s*(4.5-.875),33.4,.875);bow(f,c+s*(2.75-.875),36.2,.875)}bow(f,c,37.6,1)
    const e=[31,37.2];roof([-1,1].map(s=>[spot(f,c+s*4.7,-.45,e[0]),spot(f,c+s*4.7,-4,e[0]),spot(f,c,-8.2,e[1]),spot(f,c,-.45,e[1])]))
    loose('#dcdcd8',IRON,()=>{const [x,z]=f.at(c,-.3);k.cone(x,z,.07,.03,38.5,44.5,6)})
  }
  /** The half round stair tower before it, eight-sided above the eaves, with a small cap of lead. */
  function stair(){
    const c=[26.35,-3.35],b=77,ring=corners(c,2.95,eight(b-22.5)),faces=sides(ring),out=f=>{const [x,z]=f.at(f.long/2,1),[e,g]=f.at(f.long/2,0);return Math.atan2(x-e,g-z)*57.2958}
    const flats=[[b,1.7],[b-45,1.7],[b+45,1.7]],body=drum(...c,2.8,flats,40),ops=[]
    for(const [a,ys] of [[b,[[12.4,1.6],[16.95,1.7],[22.4,2.4]]],[b-45,[[16.2,1.6],[22.4,2.4]]],[b+45,[[13.2,1.6],[17.4,1.7],[22.4,2.4]]]]){const f=side(...c,2.8,a,1.7);for(const [y,h] of ys)ops.push(...win(f,.85,y,.95,h,{kind:y>20?'segment':'rect',rim:.17,bars:[2,3]}))}
    u({ink:WHITE,kind:PLASTER},()=>k.solid(body,9.5,25.5,{openings:ops}))
    for(const f of faces){const a=((out(f)-b+540)%360)-180,seen=Math.abs(a)<100;cornice(f,26.1);wall(f,30.3,seen?win(f,f.long/2,27.4,1.15,2.4,{rim:.17,bars:[2,3]}):[],{y0:25.4});if(!seen)continue
      trim(()=>{for(const y of [26.9,30.1])block(f,0,f.long,y,y+.18,.1);for(const e of [.1,f.long-.1])block(f,e-.1,e+.1,26,30.2,.08)});const r=f.long/2;u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[0,30.2],[f.long,30.2],...curve(r,30.3,r,r*.95,0,Math.PI).slice(0)].filter((q,i)=>i!==2&&i!==10)));bow(f,r,30.3,r,r*.95)}
    const t=eight(b-22.5);dome(c,t,[[2.95,30.3],[2.75,31.6],[2.7,31.7]],LEAD);dome(c,t,[[2.75,31.6],[2.75,32.5]],'#59655f');dome(c,t,[[3.1,32.45],[2.7,33],[1.9,33.35],[1.1,33.8],[.45,34.7],[.05,35.8]],DEEP)
  }
  /** The chapel tower: round and buttressed below, six-sided above, with bows all round under the great dome. */
  function chapel(){
    const c=SE,turns=[350,48,110,170,230,290],ring=corners(c,5.65,turns),f2=F(S1,S2),base=drum(...c,5.6,[[79,2.8],[141,2.8]],48),ops=[]
    for(const a of [79,141]){const f=side(...c,5.6,a,2.8),y=14.3,h=5.4,w=1.75;trim(()=>{arch(f,1.4,y,y+h-1.5,w/2,.34,.07,2);const L=[-1,1];for(const s of L){block(f,1.4+s*(w/2+.17)-.17,1.4+s*(w/2+.17)+.17,y-.2,y+h-1.5,.1);let o=[w/2+.17,y+h-1.5];for(let i=1;i<=5;i++){const t=i/5*Math.PI/3,q=[-w/2+w*Math.cos(t)+.17*(1-i/5),y+h-1.5+w*Math.sin(t)+.15*i/5];k.beam(spot(f,1.4+s*o[0],.02,o[1]),spot(f,1.4+s*q[0],.02,q[1]),.3,.34);o=q}block(f,1.4+s*.3-.05,1.4+s*.3+.05,y,y+h-1.6,-.12,-.3)}for(const s of L)arch(f,1.4+s*.3,y+h-1.75,y+h-1.75,.2,.09,-.12,8,0,360);arch(f,1.4,y+h-1.2,y+h-1.2,.2,.09,-.12,8,0,360);block(f,.3,2.5,y-.35,y-.1,.2)});ops.push([f.at(1.4),y,'pointed',w,h,.45,'pane'])}
    u({ink:WHITE,kind:PLASTER},()=>k.solid(base,9,20.5,{openings:ops}))
    for(const [a,w,top] of [[45,1.7,19.9],[113,1.9,20.3],[170.5,1.8,19.9]]){const f=side(...c,5.5,a,w);u({ink:WHITE,kind:PLASTER},()=>block(f,0,w,10,top,.25,-.5,2.55))}
    for(const a of [58,98,122,158]){const f=side(...c,5.62,a,1);trim(()=>k.polygon([spot(f,.5,.08,18.9),spot(f,.95,.08,19.5),spot(f,.5,.08,20.1),spot(f,.05,.08,19.5)]))}
    trim(()=>{k.cone(...c,5.72,5.95,20.3,20.55,48);k.cone(...c,5.95,5.8,20.55,20.75,48)})
    const top=(f,mid,r,o={})=>{u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[mid-r,29.6],[mid+r,29.6],...curve(mid,30,r,r*.95,0,Math.PI)],o.ops||[]));bow(f,mid,30,r,r*.95)}
    for(const [i,f] of sides(ring).entries()){
      const b=[350,290,230,170,110,48][i],seen=b===170||b===110||b===48,L=f.long/2;if(!seen){wall(f,30,[],{y0:22});continue}
      const bay=b===170;wall(f,29.6,bay?[]:[...win(f,L,21.9,1.3,2.6,{rim:.2}),...win(f,L,26.2,1.25,2,{rim:.2,bars:[2,3]})],{y0:20.6})
      for(const y of [21.2,25.4,28.6])line(f,y,.24,.14);trim(()=>{for(const e of [.15,f.long-.15])block(f,e-.15,e+.15,20.7,29.4,.09);block(f,-.1,f.long+.1,29.25,29.6,.24)});loose(OCHRE,PLAIN,()=>{for(const e of [.5,f.long-.5])arch(f,e,30.05,30.05,.2,.12,.12,10,0,360)})
      const r=Math.min(L-.1,2.1);top(f,L,r,{ops:win(f,L,30.1,.95,1.15,{kind:'segment',rim:.13,bars:[2,2]})});if(bay)oriel(f,L)
    }
    copper([ring.map(q=>P(q,29.62))],DEEP);dome(c,Array.from({length:12},(_,i)=>i*30+5),[[4.65,29.6],[4.7,31.3],[4.8,32.6],[4.5,34.4],[3.7,36],[2.5,37.2],[1.2,37.85],[.3,38]],DEEP);flower(c,38)
    // The south side beyond the drain pipe: windows of the 16th century, buttresses, and two gables under roofs of copper.
    const L=f2.long;wall(f2,29.6,[...[1.7,5,8].flatMap(q=>win(f2,q,21.9,1.15,2.3,{rim:.18})),...[1.7,5.4].flatMap(q=>win(f2,q,26.1,1.05,1.7,{rim:.18,bars:[2,3]})),[f2.at(3.3),14.6,'pointed',1.1,3.2,.45,'pane'],[f2.at(8.2),14.4,'pointed',1.5,4.9,.45,'pane']])
    trim(()=>{for(const [q,y,w,h] of [[3.3,14.6,1.1,3.2],[8.2,14.4,1.5,4.9]]){for(const s of [-1,1]){block(f2,q+s*(w/2+.12)-.12,q+s*(w/2+.12)+.12,y-.15,y+h-w*.86,.08);let o=[w/2+.12,y+h-w*.86];for(let i=1;i<=5;i++){const t=i/5*Math.PI/3,v=[-w/2+w*Math.cos(t)+.12*(1-i/5),y+h-w*.86+w*Math.sin(t)+.12*i/5];k.beam(spot(f2,q+s*o[0],.02,o[1]),spot(f2,q+s*v[0],.02,v[1]),.26,.24);o=v}}}});for(const y of [20.4,25.4])line(f2,y,.22,.12);cornice(f2,29.6);pipe(f2,.1)
    for(const [q,h] of [[1.6,17.6],[6,19.4]]){u({ink:WHITE,kind:PLASTER},()=>{block(f2,q-.65,q+.65,10.5,h-2.4,1.95,-.1,2.1);block(f2,q-.65,q+.65,h-2.4,h,1.2);for(const [y,o,b] of [[h-2.4,1.95,1.15],[h,1.2,0]])for(const s of [-1,1]){const t=[spot(f2,q+s*.65,b,y),spot(f2,q+s*.65,o,y),spot(f2,q+s*.65,b,y+.7)];k.polygon(s>0?t.reverse():t)}});loose('#5c6763',PLAIN,()=>{for(const [y,o] of [[h-2.4,2.15],[h,1.4]])k.quad(spot(f2,q-.75,o,y-.1),spot(f2,q+.75,o,y-.1),spot(f2,q+.75,y===h?0:1.15,y+.75),spot(f2,q-.75,y===h?0:1.15,y+.75))})}
    for(const q of [2,5.7])zwerch(f2,q,3.6,{base:29.6,mid:1.5,box:3.7,ridge:4.4,run:[7.4,7.6],ink:COPPER,lights:false});top(f2,8.9,1.3)
    copper([[P(f2.at(0,.3),29.6),P(f2.at(L,.3),29.6),P(f2.at(L,-6),33),P(f2.at(0,-6),33)],[P(f2.at(0,-6),33),P(f2.at(L,-6),33),P(f2.at(L,-11.6),30),P(f2.at(0,-11.6),30)]],COPPER);slab(f2.at(-.05,-.4),f2.at(-.05,-9.8),29,35,.5);stack([22.4,25.7],31,35.8)
  }
  /** The bay window on the side of the chapel tower towards the park. */
  function oriel(f,c){
    const w=1.35,o=1.1,g=F(f.at(c-w,o),f.at(c+w,o)),l=F(f.at(c-w,0),f.at(c-w,o)),r=F(f.at(c+w,o),f.at(c+w,0))
    trim(()=>{const q=(u0,v,y)=>spot(f,u0,v,y);k.quad(q(c-w*.8,.1,19.6),q(c+w*.8,.1,19.6),q(c+w,o,20.6),q(c-w,o,20.6));for(const s of [-1,1]){const a=[q(c+s*w*.8,.1,19.6),q(c+s*w,o,20.6),q(c+s*w,0,20.6)];k.polygon(s>0?a.reverse():a);block(f,c+s*(w-.2)-.16,c+s*(w-.2)+.16,19.2,20.6,o,-.1,.2)}})
    wall(g,29.3,[...win(g,w,21.9,1.5,2.6,{rim:.2}),...win(g,w,26.2,1.4,2,{rim:.2,bars:[2,3]})],{y0:20.55});for(const q of [l,r])wall(q,29.3,win(q,o/2,21.9,.55,2.6,{rim:.1,bars:[2,4]}),{y0:20.55})
    for(const q of [l,g,r])for(const y of [20.6,24.9,25.7,28.9])line(q,y,.2,.12);trim(()=>{for(const e of [.14,2*w-.14])block(g,e-.14,e+.14,20.6,29.1,.1);block(g,-.15,2*w+.15,29.1,29.4,.25,-1);k.polygon([spot(g,-.1,.1,29.4),spot(g,2*w+.1,.1,29.4),spot(g,w,.1,30.2)]);k.beam(spot(g,-.2,-.35,29.4),spot(g,w,-.35,30.25),1.1,.14);k.beam(spot(g,w,-.35,30.25),spot(g,2*w+.2,-.35,29.4),1.1,.14)})
  }

  function corner(){
    const r=[E1,...T],tip=[15.5,-33.8]
    for(let i=1;i<r.length;i++){const f=F(r[i-1],r[i]),L=f.long/2;cornice(f,31);line(f,28.2,.22);wall(f,31,i<2?[]:[...win(f,L,12.7,1.5,2.7,{bars:[3,4]}),...win(f,L,18.9,1.25,2.6,{hood:'arc'}),...win(f,L,23.9,1.25,2.8,{kind:i===3?'rect':'round',hood:i===3?undefined:'tri'}),...win(f,L,29,1.1,1.1,{bars:[2,2]})])
      if(i===3)trim(()=>{block(f,L-1.3,L+1.3,22.75,23,.95);block(f,L-1.1,L+1.1,22.5,22.75,.7);block(f,L-1.3,L+1.3,23.85,24,.95,.75);for(let q=-1.15;q<1.2;q+=.33){const [x,z]=f.at(L+q,.85);k.cone(x,z,.05,.1,23,23.4,6);k.cone(x,z,.1,.05,23.4,23.85,6)}for(const s of [-1,1]){block(f,L+s*1.22-.08,L+s*1.22+.08,23.85,24,.95,0);block(f,L+s*.8-.12,L+s*.8+.12,21.9,22.5,.6,-.05,.1)}arch(f,L,27.35,27.4,.6,.2,.2,8);block(f,L-1,L+1,27,27.2,.25)})
      roof([[P(f.at(-.2,.45),30.95),P(f.at(f.long+.2,.45),30.95),P(tip,36.4)]]);loose('#4b4643',PLAIN,()=>k.beam(P(f.at(0,.45),31),P(tip,36.45),.3,.14))}
    stack([15.8,-34.2],34.5,37.6,.95,63)
  }

  function north(){
    const f=F(T[3],N1),I=F(CNW,CNE),J=F(CNE,E1),O=F(N1,N2),Q=F(N2,[-36.5,-15.6]),even=Array.from({length:10},(_,i)=>2.9+i*4.3)
    palace(f,even);for(const c of [15.2,32.4])pipe(f,c);wall(O,31);wall(Q,31,axis(Q,5));cornice(Q,31);line(Q,28.35,.22)
    // Towards the court, window by window after a straight photograph; one is a door, two share a portal.
    line(I,23.45);line(I,28.35,.22);cornice(I,31);wall(I,31,[...axis(I,2.65),...axis(I,7.1,{low:0}),...win(I,7.1,15.5,1.1,.9,{hood:'tri',bars:[2,2]}),...win(I,7.1,11.75,1.5,3,{kind:'round',back:'door'}),...axis(I,11.6),...axis(I,16.5,{low:0}),...axis(I,19.5,{low:0}),...axis(I,24.3),...twin(I,18)]);pipe(I,.2);pipe(I,I.long-.2)
    loose('#c9c2a4',PLASTER,()=>block(I,12.75,15.45,28.6,30.4,.05));loose('#b08a3c',PLAIN,()=>{for(let i=0;i<9;i++){const a=Math.PI*(1.12+i*.095);k.beam(spot(I,14.1,.07,30.1),spot(I,14.1+Math.cos(a)*1.15,.07,30.1+Math.sin(a)*1.3),.03,.02)}k.beam(spot(I,14.1,.08,30.1),spot(I,14.1,.9,28.9),.03)})
    wall(J,31,[],{y0:20});cornice(J,31)
    const a=[-23.5,-17],b=[15.5,-33.8],e=30.95,o=q=>P(q,e);roof([[o(f.at(0,.45)),o(f.at(f.long,.45)),P(a,36.4),P(b,36.4)],[o(I.at(-1,.45)),o(I.at(I.long,.45)),P(mix(a,b,.62),36.4),P(a,36.4)],[o(I.at(I.long,.45)),o(J.at(J.long,.3)),P(b,36.4),P(mix(a,b,.62),36.4)],[o(N1),o(N2),P(a,36.4)]])
    loose('#9d5744',TILES,()=>k.beam(P(a,36.45),P(b,36.45),.34,.2));stack([-6.8,-28.8],33,38);stack([-3,-26],34,37.2,.6);stack([9,-31.3],35,37.1);stack([5,-24.5],31,34.4,.5)
  }
  /** Two gates under one cornice, with a jug over each. */
  function twin(f,c){
    trim(()=>{block(f,c-3.6,c+3.6,17.15,17.45,.55);block(f,c-3.3,c+3.3,16.75,17.15,.35);for(const s of [-1,0,1])block(f,c+s*2.75-.4,c+s*2.75+.4,11.4,16.75,.2);for(const s of [-1,1]){arch(f,c+s*1.45,11.5,14.75,1.05,.25,.28,10);block(f,c+s*1.45-.22,c+s*1.45+.22,15.8,16.85,.5,-.1,.32);block(f,c+s*1.45-1.05,c+s*1.45+1.05,16,16.75,.1);const [x,z]=f.at(c+s*1.5,.35);k.cone(x,z,.22,.42,17.45,17.75,9);k.cone(x,z,.42,.18,17.75,18.05,9);k.polygon([spot(f,c+s*1.5-1.35,.12,17.45),spot(f,c+s*1.5+1.35,.12,17.45),spot(f,c+s*1.5+.85,.12,18.2),spot(f,c+s*1.5-.85,.12,18.2)])}})
    return [-1,1].map(s=>[f.at(c+s*1.45),11.5,'round',2.1,4.3,.6,'door'])
  }

  function west(){
    const f=F(W0,W1),I=F(CSW,CNW)
    palace(f,[2.4,6.4,10.4,14.4,25,29.4,33.8],{pair:19.7,low:13.2});for(const c of [12.4,22.8])pipe(f,c)
    line(I,23.45);line(I,28.35,.22);cornice(I,31);wall(I,31,[...[2.2,6.6,10.9,15.2,24.4,28.6,33,37.6].flatMap((c,i)=>axis(I,c,{low:i%4===1?0:13.5,door:i%4===1})),...axis(I,18.3,{low:0}),...axis(I,21.3,{low:0}),...twin(I,19.8)]);pipe(I,13);pipe(I,26.5)
    const a=[-26.6,-9],b=[-12.8,28.2],y=34.6,e=30.95;roof([[P(f.at(-1,.45),e),P(f.at(f.long+1,.45),e),P(b,y),P(a,y)],[P(I.at(-1,.45),e),P(I.at(I.long+1,.45),e),P(a,y),P(b,y)]]);loose('#9d5744',TILES,()=>k.beam(P(a,y+.05),P(b,y+.05),.34,.2))
    slab([-28.2,1.8],[-23.2,-.2],31.5,36.7,.8,true);slab([-19.9,22.9],[-14.6,20.8],31.5,36.6,.8,true)
    clock(f,I)
  }
  /** The turret across the roof: white walls, a clock to each side between scrolls, and an open lantern. */
  function clock(f,I){
    const c=[-20,11.2],g=F([c[0]-f.d[0]*2.8,c[1]-f.d[1]*2.8],[c[0]+f.d[0]*2.8,c[1]+f.d[1]*2.8]),q=(a,o)=>g.at(2.8+a,o),box=(a,o,y0,y1)=>k.solid([q(-a,o),q(a,o),q(a,-o),q(-a,-o)],y0,y1)
    u({ink:WHITE,kind:PLASTER},()=>box(2.7,3.4,31.2,35.3));trim(()=>box(2.95,3.65,35.3,35.65));loose('#3f4744',PLAIN,()=>{for(const h of [g,F(g.at(g.long),g.at(0))])block(h,.75,g.long-.75,31.3,35.2,3.44,3.3)})
    const e=[[-3.1,3.8],[3.1,3.8],[3.1,-3.8],[-3.1,-3.8]].map(v=>P(q(...v),35.65)),t=[[-1.2,1.3],[1.2,1.3],[1.2,-1.3],[-1.2,-1.3]].map(v=>P(q(...v),36.6));copper(e.map((v,i)=>[v,e[(i+1)%4],t[(i+1)%4],t[i]]))
    for(const [h,o] of [[g,1],[F(g.at(g.long),g.at(0)),1]]){const d=4.75*o,m=g.long/2,face=h.part(0,h.long,d);u({ink:WHITE,kind:PLASTER},()=>k.solid([h.at(m-1.35,d),h.at(m+1.35,d),h.at(m+1.35,3.2),h.at(m-1.35,3.2)],30.9,34.4))
      loose('#22262a',PLAIN,()=>block(face,m-1.08,m+1.08,31.75,33.95,.03,0));loose('#cfa655',PLAIN,()=>{arch(face,m,32.85,32.85,.94,.05,.05,24,0,360);arch(face,m,32.85,32.85,.6,.03,.05,20,0,360);for(let i=0;i<12;i++){const a=i*Math.PI/6;k.beam(spot(face,m+Math.cos(a)*.68,.05,32.85+Math.sin(a)*.68),spot(face,m+Math.cos(a)*.9,.05,32.85+Math.sin(a)*.9),.06,.03)}k.beam(spot(face,m,.08,32.85),spot(face,m+.3,.08,33.3),.08,.03);k.beam(spot(face,m,.08,32.85),spot(face,m+.75,.08,32.75),.06,.03)})
      trim(()=>{block(face,m-1.5,m+1.5,34.1,34.4,.2,-1.4);k.polygon([spot(face,m-1.5,.12,34.4),spot(face,m+1.5,.12,34.4),spot(face,m,.12,35)]);k.beam(spot(face,m-1.65,-.6,34.4),spot(face,m,-.6,35.05),1.7,.16);k.beam(spot(face,m,-.6,35.05),spot(face,m+1.65,-.6,34.4),1.7,.16)})
      loose('#e6d6c4',PLAIN,()=>{for(const s of [-1,1]){arch(face,m+s*2.05,31.75,31.75,.3,.4,-.1,12,0,360);arch(face,m+s*1.65,33.4,33.4,.1,.22,-.1,10,0,360);k.beam(spot(face,m+s*2.4,-.35,32.1),spot(face,m+s*1.7,-.35,33.3),.5,.3)}})}
    const l=[mix(q(0,0),c,.5)[0],mix(q(0,0),c,.5)[1]],w=eight(20),at=(r,y)=>w.map(a=>P(on(l,r,a),y))
    loose('#454e4b',PLAIN,()=>{k.cone(...l,1.95,1.6,36.3,37.1,8);for(const [i,v] of at(1.4,37).entries()){k.beam(v,[v[0],39.9,v[2]],.34,.34);const n=at(1.4,37)[(i+1)%8];for(const y of [37.5,38])k.beam([v[0],y,v[2]],[n[0],y,n[2]],.05)}});dome(l,w,[[1.6,39.8],[1.8,40.1],[1.8,40.3]],LEAD);dome(l,w,[[1.75,40.3],[1.6,40.9],[1.1,41.4],[.45,41.75],[.25,42.2]]);loose(LEAD,PLAIN,()=>k.lid(corners(l,1.6,w),39.8,[],false));loose('#4f5f59',PLAIN,()=>{k.cone(...l,.2,.5,42.1,42.3,10);k.cone(...l,.5,.15,42.3,42.5,10)});ball(l,42.4,1.6)
  }

  function south(){
    const f=F(S0,S1),I=F(CSE,CSW)
    palace(f,[5.6,9.1,12.7,16.3,19.9,29.7,33.4,37].map(c=>c),{pair:24.8,low:13.9,h:2});for(const c of [14.5,27.2])pipe(f,c)
    line(I,23.45);line(I,28.35,.22);cornice(I,31);wall(I,31,[2.6,7.1,11.6,16.1,20.6].flatMap((c,i)=>axis(I,c,{low:i?13.5:0,door:!i})));pipe(I,I.long-.2);const J=F([24,19.9],CSE);wall(J,31,[],{y0:20});cornice(J,31)
    const a=[-12,33.4],b=[22.3,26],y=34.7,e=30.95;roof([[P(f.at(3,.45),e),P(f.at(f.long,.45),e),P(b,y),P(a,y)],[P(J.at(1.5,.45),e),P(I.at(I.long+1,.45),e),P(a,y),P(b,y)]]);loose('#9d5744',TILES,()=>k.beam(P(a,y+.05),P(b,y+.05),.34,.2));stack([9.3,28.6],33,35.9,.65)
  }

  function domes(){
    // The two eight-sided towers, and beside each a raised room under a curved copper roof.
    for(const [c,turn,look,low,top] of [[SW,8,[165,210,255,300],13.6,42.2],[NW,0,[158,203,248,293,338],13.2,42.7]]){
      const turns=eight(turn),ring=corners(c,6.1,turns)
      for(const f of sides(ring)){const [x,z]=f.at(f.long/2,0),b=(Math.atan2(x-c[0],c[1]-z)*57.2958+360)%360,seen=look.some(a=>Math.abs(a-b)<24),L=f.long/2
        const up=win(f,L,32.4,1.15,2.1,{hood:'arc',bars:[2,3]});line(f,35.7,.22,.16);cornice(f,38.1);wall(f,38.1,[...up,...seen?axis(f,L,{low}):[],[f.at(L),36.35,'ring',.75,1,.25,'pane']],{y0:seen?undefined:28});trim(()=>arch(f,L,36.85,36.85,.42,.15,.08,14,0,360));if(seen){line(f,23.45);line(f,28.35,.22);cornice(f,31.05)}}
      dome(c,turns,[[6.75,38.05],[6.45,38.8],[5.85,39.7],[4.9,top-1.85],[3.7,top-1],[2.2,top-.3],[.8,top],[.2,top+.05]]);ball(c,top,1.9)
    }
    const f=F(S0,S1),q=(a,o)=>f.at(a,-o)
    attic([q(2.5,0),q(11.9,0),q(11.9,11.3),q(3.5,11.3)],35.3,37.15,[9.1-2.5],0);attic([[-28.6,-8.2],[-21.4,-10.8],[-25.2,-22.4],[-30.5,-19.6]],35.7,37.5,[4],0)
    slab([-28.6,-14.7],[-27.4,-16.7],39,41.9,.7)
  }
  /** A raised room: ring runs along its first front, then back; the roof is a shallow curve over its depth. */
  function attic(r,y0,y1,at){
    const [a,b,c,d]=r,n=10,f=sides(r),v=(p,q,t)=>{const m=mix(p,q,t);return [m[0],y0+(y1-y0)*(1-(2*t-1)**2),m[1]]}
    f.forEach((g,i)=>{if(i%2){u({ink:WHITE,kind:PLASTER},()=>front(k,g,[[0,29],[g.long,29],...Array.from({length:n+1},(_,j)=>{const t=1-j/n;return [g.long*t,y0+(y1-y0)*(1-(2*t-1)**2)]})]));trim(()=>{for(let j=0;j<n;j++){const h=t=>y0+(y1-y0)*(1-(2*t-1)**2);k.beam(spot(g,g.long*j/n,0,h(j/n)-.12),spot(g,g.long*(j+1)/n,0,h((j+1)/n)-.12),.5,.26)}});return}
      const c0=i?g.long/2:at[0];wall(g,y0,win(g,c0,32.2,1.15,1.9,{bars:[2,3]}),{y0:30.9});cornice(g,y0+.05);line(g,31,.2);u({ink:WHITE,kind:PLASTER},()=>k.polygon([spot(g,c0-2.4,.06,y0),spot(g,c0+2.4,.06,y0),spot(g,c0,.06,y0+1.15)]));trim(()=>{for(const s of [-1,1])k.beam(spot(g,c0+s*2.6,-.1,y0+.02),spot(g,c0,-.1,y0+1.25),.5,.18);arch(g,c0,y0+.1,y0+.1,.8,.14,.12,8)})})
    u({ink:COPPER,kind:PLAIN,loose:'roof'},()=>{for(let j=0;j<n;j++){const s=j/n,t=(j+1)/n,A=[v(a,d,s),v(b,c,s),v(b,c,t),v(a,d,t)];const [p,q,w]=A,ny=(q[2]-p[2])*(w[0]-p[0])-(q[0]-p[0])*(w[2]-p[2]);k.quad(...(ny>0?A:[...A].reverse()))}});loose(COPPER,PLAIN,()=>{for(let i=0;i<=8;i++){for(let j=0;j<n;j++){const h=t=>{const A=v(a,d,t),B=v(b,c,t);return A.map((w,x)=>w+(B[x]-w)*i/8+(x===1?.04:0))};k.beam(h(j/n),h((j+1)/n),.05,.07)}}})
  }

  function court(){
    const c=STAIR,turns=eight(6),ring=corners(c,5.55,turns)
    for(const f of sides(ring)){
      const [x,z]=f.at(f.long/2,0),b=(Math.atan2(x-c[0],c[1]-z)*57.2958+360)%360,L=f.long/2,seen=b>150||b<5,glass=Math.abs(b-208.5)<20||Math.abs(b-298.5)<20;if(!seen){wall(f,27.5,[],{y0:21});continue}
      const ops=glass?[...win(f,L,14.5,1.6,3.9,{kind:'round',rim:.28,bars:[4,7]}),...win(f,L,20.2,1.6,3.2,{kind:'segment',rim:.2,bars:[4,6]}),[f.at(L),27.95,'ring',1.15,1.15,.3,'pane']]:[]
      u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[0,9.8],[f.long,9.8],...curve(L,27.5,L,L*.95,0,Math.PI,12)],ops));bow(f,L,27.5,L,L*.95)
      trim(()=>{arch(f,L,28.5,28.5,.6,.16,.12,14,0,360);block(f,.3,f.long-.3,27.2,27.35,.08);block(f,-.05,f.long+.05,25.8,26.1,.1);block(f,-.12,f.long+.12,26.1,26.35,.26);for(let i=0;i<5;i++)arch(f,.45+i*(f.long-.9)/4,25.6,25.6,.09,.06,.1,8,0,360);block(f,0,f.long,25.35,25.45,.08);for(const y of [14.2,20])block(f,0,f.long,y,y+.14,.08);block(f,-.04,f.long+.04,19,19.25,.14);block(f,0,f.long,11.2,12.1,.12)
        if(glass){for(const s of [-1,1]){block(f,L+s*1-.09,L+s*1+.09,19.3,25.1,.1);const [q,w]=f.at(L+s*1,.03);k.cone(q,w,.15,.01,25,25.5,4)}arch(f,L,23.9,23.9,.75,.14,.1,8);block(f,L-1,L+1,23.6,23.75,.1)}
        else for(const [y0,y1] of [[14.9,18.4],[20.7,25]])for(const s of [-1,1]){block(f,L+s*1.15-.09,L+s*1.15+.09,y0,y1,.07);const y=s<0?y0:y1-.16;block(f,L-1.24,L+1.24,y,y+.16,.07)}})
      pipe(f,.06,27.2)
    }
    dome(c,turns,[[5.7,27.2],[5.6,28.3],[5.2,29.4],[4.4,30.4],[3.2,31.2],[1.8,31.75],[.6,31.9],[.2,31.95]],DEEP);flower(c,31.9,2.9)
    copper([[P([9.5,-3.2],27.4),P([9.6,7.2],27.4),P([14.5,6.6],27.9),P([12,-5],27.9)]],DEEP)
    for(const [x,z,a] of [[-6,2,40],[-5.4,2.6,200],[1,14,120],[-12,-6,80],[44,8,250],[45,9,300],[37,-14,110]])p.person(x,z,a)
    for(const [x,z] of [[-14,-11.8],[-17.3,-10.6],[-5.7,-15.2],[-19,-7.5]])loose('#8a5a44',PLAIN,()=>k.cone(x,z,.3,.4,ground(x,z),ground(x,z)+.6,9)),p.tree(x,z,{y:ground(x,z)+.4,kind:'cypress',h:2})
  }
}

/** The survey's one block for the castle and the covered ramp west of it are left out. */
const own=(x,z)=>Math.abs(x)<42&&Math.abs(z)<44
export const castle=surveyed({
  id:'celle',name:['Celle Castle','Schloss Celle'],place:['Germany','Deutschland'],spot:[10.07764,52.62382],zero:30,survey:250,reach:250,park:170,office:'ni',more,
  clear:own,sun:[122,36],
  look:{loose:true,wall:['#e8dfcf',PLASTER],roof:['#a4604c',TILES],openings:(k,ground,data)=>{for(const b of data)if(b.foot[0]&&own(...b.foot[0][0]))b.skip=true;return []}},
  home:[[8,20,0],108,20,112],mini:{view:[[2,18,0],112,30,130],foot:6},table:[3,0,62,115],
  about:['The outline comes from the official survey of Lower Saxony; roofs, dormers, domes and the ground follow its height models of one metre. Windows, gables and ornaments are drawn by hand after photographs of the east, south and west fronts and of the court. No photograph was found of the north front and of the court side of the south wing: their windows are estimates in the style of the others, as are the raised room beside the north-west tower and small ornaments. The rooms are not shown.','Der Umriss stammt aus der amtlichen Vermessung Niedersachsens; Dächer, Zwerchhäuser, Kuppeln und Gelände folgen ihren Höhenmodellen von einem Meter. Fenster, Giebel und Schmuck sind von Hand nach Fotografien der Ost-, Süd- und Westseite und des Hofes gezeichnet. Von der Nordseite und der Hofseite des Südflügels fand sich keine Fotografie: Ihre Fenster sind nach dem Vorbild der übrigen geschätzt, ebenso der erhöhte Raum neben dem Nordwestturm und kleiner Schmuck. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The four wings around their court on the old castle mound, with the park and the moat.','Die vier Flügel um ihren Hof auf dem alten Burghügel, mit Park und Schlossgraben.']]],
  sights:[[['Front towards the town','Stadtseite'],[29,21,-4],77,5,62],[['Chapel tower','Kapellenturm'],[31,22,23],130,6,40],[['Round gables','Runde Giebel'],[28,29,-3],80,6,27],[['Portal','Portal'],[31,14.5,14.5],80,3,15],[['South front over the moat','Südfront über dem Graben'],[2,18,36],172,3,120],[['Court','Schlosshof'],[3,19,2],285,36,46],[['Stair tower in the court','Treppenturm im Hof'],[8,23,2],205,26,34],[['Clock turret','Uhrturm'],[-20,34,11],100,8,26],[['Domed towers','Kuppeltürme'],[-20,28,16],245,12,85],[['From above','Von oben'],[0,20,0],150,56,115]],
  story:[['A castle beside the river Aller guarded this place in the Middle Ages, and cellars and the foot of a tower of about 1292 are still inside the walls. From 1378 the dukes of Brunswick-Lüneburg lived here instead of in Lüneburg, and by the end of the 15th century four wings stood around the court.','Im Mittelalter sicherte eine Burg an der Aller diesen Ort; Keller und der Fuß eines Turmes aus der Zeit um 1292 stecken noch in den Mauern. Ab 1378 residierten die Herzöge von Braunschweig-Lüneburg hier statt in Lüneburg, und am Ende des 15. Jahrhunderts standen vier Flügel um den Hof.'],
    ['The chapel was consecrated in 1485. From about 1530 Duke Ernest the Confessor, who brought the Reformation to his land, gave the castle its Renaissance dress. William the Younger had the chapel richly furnished for Lutheran services from 1565.','Die Kapelle wurde 1485 geweiht. Ab etwa 1530 gab Herzog Ernst der Bekenner, der in seinem Land die Reformation einführte, dem Schloss sein Renaissancekleid. Wilhelm der Jüngere ließ die Kapelle ab 1565 für den lutherischen Gottesdienst reich ausstatten.'],
    ['George William, the last duke in Celle, moved here in 1665. He and his Huguenot wife Éléonore d’Olbreuse made the castle a baroque court with fronts after Venetian models and a theatre, built from about 1670 to 1675. Their daughter Sophie Dorothea married the later King George I of Great Britain and spent about 30 years confined at Ahlden after her affair with Count Königsmarck. When George William died in 1705, Celle ceased to be a residence.','Georg Wilhelm, der letzte Herzog in Celle, zog 1665 hierher. Er und seine hugenottische Frau Éléonore d’Olbreuse machten das Schloss zu einem barocken Hof mit Fassaden nach venezianischem Vorbild und einem Theater, gebaut um 1670 bis 1675. Ihre Tochter Sophie Dorothea heiratete den späteren König Georg I. von Großbritannien und lebte nach ihrer Affäre mit dem Grafen Königsmarck rund 30 Jahre verbannt in Ahlden. Mit Georg Wilhelms Tod 1705 war Celle keine Residenz mehr.'],
    ['In 1772 Caroline Mathilde, Queen of Denmark and sister of George III, was banished to Celle after her affair with the physician Struensee. She died here on 10 May 1775, aged 23. The ramparts were levelled from the late 18th century on and became the park. Today the castle holds the Residence Museum and the theatre.','1772 wurde Caroline Mathilde, Königin von Dänemark und Schwester Georgs III., nach ihrer Affäre mit dem Arzt Struensee nach Celle verbannt. Sie starb hier am 10. Mai 1775 mit 23 Jahren. Die Wälle wurden ab dem späten 18. Jahrhundert abgetragen und zum Park. Heute birgt das Schloss das Residenzmuseum und das Theater.']],
  sources:[['Celle Tourism: The Guelphs in Celle','https://celle.travel/celle-palace/the-guelphs-in-celle'],['Lüneburger Heide: Celle Castle','https://lueneburger-heide.de/en/stadt/sehenswuerdigkeit/298/celle-celle-castle.html'],['Ancient History Sites: Celle Castle','https://www.ancient-history-sites.com/sites/celle-castle/'],['Residences of the late Middle Ages, Göttingen Academy: Celle (German)','https://adw-goe.de/fileadmin/forschungsprojekte/resikom/dokumente/pdfs/HBI/C_7_Celle.pdf'],['Residence Museum: Queen Caroline Mathilde (German)','https://dam.destination.one/767653/139a520558852b0fdb71c61ec1be36a22302b2191760c7bbda6db153d9a018da/k-nigin-caroline-mathilde.pdf']]
})
