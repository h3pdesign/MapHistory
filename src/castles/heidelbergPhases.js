import {F,front,spot} from './timber.js'
import {arc,ASHLAR,DARK,EARTH,frame,GLASS,grow,LEAVES,PLAIN,PLASTER,rect,RUBBLE,SLATE,TILES} from './kit.js'

// Heidelberg Castle before it became a ruin. What still stands is measured or drawn in heidelberg.js, each part from its first year on.
// Here is what was lost: after Merian (1620), Fouquières and Kraus (1683), the age plan of Koch and Seitz (1891) and studies of the building.
// Outlines follow walls that still stand where they can. Heights are read off the old views, so they may be wrong by metres; before 1500 nearly all is a guess.
const RED='#ad8071',ROUGH='#ae8c7d',TRIM='#b98f7f',LIME='#cfc3b1',SLATES='#6a7078',TILE='#92594a',HEDGE='#48663a',GRAVEL='#c2b394'
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],steps=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n)

export function phases(k,ground,p,m,{FRED,ENGLISH,VALLEY,OTTO,CASK,HALL,HALLS,BELL,APOTHECARY,GATE,DEEP,sideOf}){
  const {loose,block,cupola,pane}=m,during=(from,to,draw)=>k.using({span:[from,to]},draw),made=(ink,kind,draw)=>k.using({ink,kind},draw)
  /** A piece of a roof, turned so that it is seen from above. */
  const slope=(...q)=>{const [a,b,c]=q,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(up<0?q.reverse():q)}
  const P=([x,z],y)=>[x,y,z]
  /** A roof over four corners, its ridge from the end p3 p0 to the end p1 p2. hip: how far the ridge ends before each end, 0 with a gable. */
  function roof(q,eave,top,{hip=[0,0],over=.4,ends=[over,over],ink=SLATES,kind=SLATE}={}){
    const f=F(q[0],q[1]),g=F(q[2],q[3]),e=hip.map((h,i)=>h?over:ends[i]),wide=F(q[1],q[2]).long/2,low=eave-over*(top-eave)/wide,a=mid(q[3],q[0]),b=mid(q[1],q[2]),l=Math.hypot(b[0]-a[0],b[1]-a[1])
    const [A,B,C,D]=[f.at(-e[0],over),f.at(f.long+e[1],over),g.at(-e[1],over),g.at(g.long+e[0],over)].map(c=>P(c,low)),R=P(mid(a,b,(hip[0]||-e[0])/l),top),S=P(mid(a,b,1-(hip[1]||-e[1])/l),top)
    k.using({ink,kind,loose:'roof'},()=>{slope(A,B,S,R);slope(C,D,R,S);if(hip[0])slope(D,A,R);if(hip[1])slope(B,C,S)})
    loose(ink,PLAIN,()=>{k.beam(R,S,.35,.25);for(const [x,y] of [[A,B],[C,D],...hip[0]?[[D,A]]:[],...hip[1]?[[B,C]]:[]])k.beam([x[0],x[1]-.08,x[2]],[y[0],y[1]-.08,y[2]],.16,.22)})
  }
  /** Rows of windows in pairs: [[sill, width of one, height, how many, options]]. */
  const rows=(f,list=[])=>list.flatMap(([y,w,h,n,o])=>steps(.7,f.long-.7,n).flatMap(u=>pane(f,u,y,w,h,{n:2,gap:.18,bars:null,...o})))
  /**
   * A house over four corners, against the clock, its ridge along the first side. ends: 'step', 'timber' or metres of a hip, for the end p3 p0 and
   * the end p1 p2. windows: rows for each side; frame: from this height on half-timbered; dormers, chimneys: their number.
   */
  function house(q,y0,eave,top,{ends=['step','step'],windows=[],ink=LIME,kind=PLASTER,cover=[SLATES,SLATE],timber,dormers=0,chimneys=0,quoins=false}={}){
    const f=q.map((a,i)=>F(a,q[(i+1)%4])),ops=f.flatMap((g,i)=>rows(g,windows[i]))
    made(ink,kind,()=>k.solid(q,y0,timber??eave,{openings:ops.filter(o=>o[1]+o[4]<(timber??eave))}))
    if(timber!==undefined){const over=grow(q,.3);made('#d9ccb4',PLASTER,()=>k.solid(over,timber,eave,{openings:ops.filter(o=>o[1]>timber)}));over.forEach((a,i)=>{const g=F(a,over[(i+1)%4]);m.truss(g,timber,[[0,eave],[g.long,eave]],[timber+.05],{step:1.7,free:ops.filter(o=>o[1]>timber).map(o=>{const u=(o[0][0]-a[0])*g.d[0]+(o[0][1]-a[1])*g.d[1];return [u-o[3]/2-.1,u+o[3]/2+.1,o[1]-.1,o[1]+o[4]+.1]})})})}
    roof(q,eave,top,{hip:ends.map(e=>typeof e==='number'?e:0),ends:ends.map(e=>e==='step'?-.3:.35),ink:cover[0],kind:cover[1]})
    ends.forEach((e,i)=>{
      const g=f[i?1:3],L=g.long
      if(e==='step'){made(ink,kind,()=>m.steps(g,eave-.05,top+.5,{n:Math.max(4,Math.round((top-eave)/1.5))}));m.dress(g.part(0,L,.13),[[eave+1,[L*.32,L*.68],{n:2,w:.5,h:1.3,kind:'rect',over:false}],...top-eave>7?[[eave+(top-eave)*.48,[L/2],{n:2,w:.45,h:1.2,kind:'rect',over:false}]]:[]])}
      if(e==='timber'){made('#d9ccb4',PLASTER,()=>front(k,g,[[0,eave],[L,eave],[L/2,top]]));m.gable(g,0,L,eave,top,{levels:Math.round((top-eave)/3)});m.dress(g.part(0,L,.03),[[eave+.7,[L*.4,L*.6],{n:1,w:.6,h:1,over:false,sill:false}]])}
    })
    const half=f[1].long/2,rise=(top-eave)/half
    if(dormers)for(const g of [f[0],f[2]])for(const [t,shift] of [[.16,0],[.5,.5]])for(let i=0;i<dormers;i++){const u=g.long*(i+.5+shift*.6)/dormers;if(u>g.long-3||u<2&&typeof ends[0]==='number')continue;const [x,z]=g.at(u,-half*t),y=eave+rise*half*t;hat(x,z,g.turn+90,y,rise)}
    const a=mid(q[3],q[0]),b=mid(q[1],q[2]);for(let i=0;i<chimneys;i++){const [x,z]=mid(a,b,(i+.7)/(chimneys+.4)),g=frame(x,z,f[0].turn);loose(TRIM,PLASTER,()=>{k.box(g,1.3,.8,top-1.6,top+1.6);k.box(g,1.5,1,top+1.5,top+1.75)})}
    if(quoins)for(const g of f)for(const u of [0,g.long])m.quoins(g,u,Math.max(y0,ground(...g.at(u,.6))),eave,{w:.8,h:.7,out:.05})
  }
  /** A small dormer with a pointed hat, as the old views show them. */
  function hat(x,z,turn,y,rise){
    const a=turn/57.2958,n=[Math.sin(a),-Math.cos(a)],q=(u,o,v)=>[x-n[1]*u+n[0]*o,y+v,z+n[0]*u+n[1]*o],r=.5,h=1.1,back=-(h/rise)
    loose(LIME,PLAIN,()=>{k.quad(q(-r,0,-.1),q(r,0,-.1),q(r,0,h),q(-r,0,h));k.polygon([q(r,0,-.1),q(r,back,h),q(r,0,h)]);k.polygon([q(-r,0,-.1),q(-r,0,h),q(-r,back,h)])})
    loose('#363e45',GLASS,()=>k.quad(q(-.3,.03,.15),q(.3,.03,.15),q(.3,.03,.9),q(-.3,.03,.9)))
    loose(SLATES,PLAIN,()=>{const t=q(0,-.45,h+1.5),s=.66,b=q(-s,.14,h),c=q(s,.14,h),d=q(s,back,h),e=q(-s,back,h);for(const v of [[b,c,t],[c,d,t],[e,b,t]])k.polygon(v)})
  }
  /** A gable with scrolls over a face: c its middle, half its width at the foot. */
  function scrolled(f,c,half,y0,top,{ink=RED,statues=false}={}){
    const h=top-y0,edge=[[1,0],[1,.4],[.94,.43],[.9,.5],[.72,.54],[.66,.58],[.66,.7],[.55,.73],[.47,.8],[.33,.83],[.3,.87],[.28,.93],[.12,.98],[0,1]].map(([a,b])=>[a*half,y0+b*h]),ring=[...edge.map(([a,y])=>[-a,y]).slice(0,-1).reverse().reverse(),...[...edge].reverse()],big=half>5,w=half*(big?.06:.13),at=(big?[...[-.72,-.55,-.24,-.07,.07,.24,.55,.72].map(a=>[a,.1,.2]),...[-.42,-.26,-.08,.08,.26,.42].map(a=>[a,.47,.16]),[0,.76,.08]]:[[-.55,.08,.24],[0,.08,.24],[.55,.08,.24],[0,.48,.2]]).map(([a,b,d])=>[a*half,y0+b*h,d*h]),holes=at.map(([a,y,d])=>[[a-w,y],[a+w,y],[a+w,y+d],[a-w,y+d]])
    made(ink,ASHLAR,()=>k.plate(f.frame(c,-.24),ring,holes,.5));loose('#363e45',GLASS,()=>{for(const [a,y,d] of at)k.quad(spot(f,c+a-w,-.3,y),spot(f,c+a+w,-.3,y),spot(f,c+a+w,-.3,y+d),spot(f,c+a-w,-.3,y+d))})
    loose(TRIM,PLAIN,()=>{
      for(const [a,b] of [[1,.4],[.72,.7]])block(f,c-half*a-.1,c+half*a+.1,y0+h*b-.35,y0+h*b,.35)
      for(const [q,b,d] of big?[[.95,0,.36],[.4,0,.36],[.86,0,.36],[.6,.42,.66],[.17,.42,.66]]:[[.95,0,.36],[.28,0,.36],[.6,.42,.66],[.25,.42,.66]])for(const s of [-1,1])block(f,c+s*q*half-half*.035,c+s*q*half+half*.035,y0+h*b,y0+h*d,.2)
      for(const s of [-1,1])for(let i=1;i<edge.length-1;i++)k.beam(spot(f,c+s*edge[i][0],-.22,edge[i][1]),spot(f,c+s*edge[i+1][0],-.22,edge[i+1][1]),.66,.2)
      for(const [q,b] of [[1,.4],[-1,.4],[.66,.7],[-.66,.7],[0,1]]){const [x,z]=f.at(c+q*half,-.2);k.cone(x,z,.2,.12,y0+h*b,y0+h*b+.8,6);k.cone(x,z,.16,0,y0+h*b+.8,y0+h*b+1.5,6)}
    })
    if(statues)for(const s of [-1,1]){const [x,z]=f.at(c+s*half*.82,.1);m.figure(x,y0+h*.42,z,1.9,{ink:'#a58a78',turn:f.turn+90,n:6})}
  }
  /** A roof that runs back from a gable, `deep` metres, over walls from y0 on. */
  const behind=(f,c,half,deep,y0,eave,top)=>{const q=[f.at(c+half,-.5),f.at(c+half,-deep),f.at(c-half,-deep),f.at(c-half,-.5)];if(eave>y0)made(LIME,PLASTER,()=>k.solid(q,y0,eave,{under:false}));roof(q,eave,top,{over:.2,ends:[0,0]})}
  const glass=(f,a,b,y0,y1,o)=>loose('#363e45',GLASS,()=>k.quad(spot(f,a,o,y0),spot(f,b,o,y0),spot(f,b,o,y1),spot(f,a,o,y1)))
  const cone=(x,z,r,y,top,{lip=.5,n=32,ink=SLATES}={})=>{k.using({ink,kind:SLATE,loose:'roof'},()=>{k.cone(x,z,r+lip,r*.8,y-.2,y+(top-y)*.16,n);k.cone(x,z,r*.8,0,y+(top-y)*.16,top,n,{under:false})});m.finial(x,top,z,1.8)}
  const slits=(x,z,r,list)=>loose('#332f2c',DARK,()=>{for(const [t,y,w=.7,h=.9] of list){const g=sideOf(x,z,r,t,2);k.quad(...[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(([a,b])=>spot(g,1+a,.08,y+b)))}})
  /** A length of wall between two places, with a small roof over its walk or with merlons. */
  function wall(a,b,wide,y0,y1,{cover=false,ink=ROUGH}={}){
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=frame(...mid(a,b),Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958),q=rect(g,l,wide);made(ink,RUBBLE,()=>k.solid(q,y0,y1))
    if(cover)k.using({ink:cover===true?SLATES:cover,kind:cover===true?SLATE:TILES,loose:'roof'},()=>k.roof(g,l,wide,y1,wide*.55,{over:.3,gable:{ink,kind:RUBBLE}}));else made(ink,RUBBLE,()=>{for(let i=0,n=Math.floor(l/2.4),v=wide/2-.25;i<n;i++){const u=-l/2+l*(i+.5)/n;k.box(frame(g.x+g.ux*u-g.uz*v,g.z+g.uz*u+g.ux*v,g.turn),1.4,.5,y1-.05,y1+1.5)}})
  }

  /* The first castle: a ring of walls around the court, a hall, a chapel, houses of timber. Its line follows the oldest walls that still stand. */
  const RING=[[-45,-31.3],[-28.4,2.3],[-22.5,12.5],[-14.2,45.4],[13,37.6],[56.5,25],[59,-9.5],[52.5,-30.3],[37,-57.5],[31.5,-65.6],[8.7,-54.4],[-3.5,-53.9],[-28.6,-41.4]]
  during(1350,1523,()=>{
    made(ROUGH,RUBBLE,()=>{k.solid(RING,-21,3,{holes:[grow(RING,-2)]});k.parapet(RING,3,{thick:.6,breast:.9,high:.9,merlon:2.2,gap:1.1,loops:false,out:0})})
    house([[-14.5,-7.5],[-24,-26.5],[-37,-20],[-27.5,-1]],-9,3.6,10.5,{ends:['timber','timber'],timber:-.6,cover:[TILE,TILES],windows:[[[-3.6,.5,1.1,4],[.6,.5,1.3,5]],[[.6,.5,1.3,3]],[],[[.6,.5,1.3,3]]],chimneys:1})
    house([[50,13],[13,23.5],[15,33.5],[52.5,23]],-7,3.4,9.5,{ends:['timber','timber'],cover:[TILE,TILES],windows:[[[-1.2,.5,1,7]]],chimneys:1})
    house([[36,-19],[41,-4.5],[55,-9.5],[49.5,-24.5]],-6,4.4,11.5,{ends:['timber','timber'],timber:.4,cover:[TILE,TILES],windows:[[[-3,.5,1.1,3],[1.5,.5,1.3,4]],[[1.5,.5,1.3,4]],[],[[1.5,.5,1.3,4]]],chimneys:1})
    p.well(9,-12)
  })
  during(1350,1489,()=>{const q=rect(frame(51,18.5,-14),10,10);made(ROUGH,ASHLAR,()=>k.solid(q,-9,18));roof(q,18,25,{hip:[5,4.99],ink:TILE,kind:TILES});slits(51,18.5,4.95,[[256,8],[256,14],[346,10]])})
  during(1350,1548,()=>house([[12,-46.7],[35.4,-58.4],[31.5,-65.4],[8.6,-54.2]],-16,6.4,14.5,{ink:ROUGH,kind:ASHLAR,windows:[[[-2.6,.6,1.3,3],[1.6,.7,2.4,5,{kind:'round',frame:0}]],[],[[-2,.4,1,4,{n:1}],[1.6,.7,2.4,6,{kind:'round',frame:0}]]],chimneys:2}))
  // The gate towards the town, east of the chapel.
  during(1350,1540,()=>{const q=[[1.6,-45.5],[7.6,-48.4],[4.7,-54.4],[-1.3,-51.5]],a=F(q[0],q[1]),b=F(q[2],q[3]);made(ROUGH,ASHLAR,()=>k.solid(q,-18,10,{openings:[[a.at(3.3),-4.6,'pointed',2.8,3.9,1.5,'dark'],[b.at(3.3),-13,'pointed',2.8,4,1.5,'dark'],[a.at(3.3),4,'rect',.8,1.4,.4,'dark'],[b.at(3.3),4,'rect',.8,1.4,.4,'dark']]}));roof(q,10,16.5,{hip:[3.3,3.29]})})
  during(1350,1600,()=>{
    // The palace chapel, long before Frederick's wing took its place.
    const L=FRED.long-1,q=[FRED.at(0),FRED.at(L),FRED.at(L,-13),FRED.at(0,-13)]
    house(q,-18.5,6.6,16.5,{ends:['step',4.5],ink:LIME,windows:[0,1,2].map(i=>i===1?[]:[[i?-3.6:-2.4,.62,i?7:5.6,4,{kind:'pointed',gap:.14,frame:0}],...i?[]:[[4.3,.4,1.1,5]]]),quoins:true})
    for(const f of [F(q[2],q[3])])for(let i=0;i<=4;i++)made(ROUGH,ASHLAR,()=>m.buttress(f,.5+(f.long-1)*i/4,.9,-19,1.5,{out:1,low:1.7,cap:1.4}))
  })
  during(1467,1600,()=>{const [x,z]=FRED.at(19,-6.5);loose(SLATES,SLATE,()=>{k.cone(x,z,.9,.9,14.5,18.6,8);k.cone(x,z,1.15,0,18.6,24.5,8)});m.finial(x,24.5,z,1)})

  /* King Rupert's house of 1400 to 1410: two storeys of stone, above them timber until 1540 */
  const RN=[[-4.7,28.4],[-7.7,10.5],[-22.7,13],[-18,30.4]],RS=[[-2.1,43.2],[-4.6,28.6],[-17.7,31],[-14.3,45.2]]
  during(1410,1539,()=>{
    house(RN,7.6,11.6,20.5,{ends:['timber','timber'],timber:7.8,windows:[[[8.8,.55,1.4,6]],[[8.8,.55,1.4,5]],[[8.8,.55,1.4,6]]],dormers:4,chimneys:2})
    house(RS,6.4,10.2,17.5,{ends:['timber','timber'],timber:6.7,windows:[[[7.6,.55,1.4,5]],[],[[7.6,.55,1.4,5]],[[7.6,.55,1.4,4]]],dormers:3,chimneys:1})
  })
  during(1540,1692,()=>{
    house(RN,7.6,12.4,22,{ends:[5,'step'],windows:[[[8.9,.6,1.9,6]],[[8.9,.6,1.9,4]],[[8.9,.6,1.9,6]]],dormers:4,chimneys:2,quoins:false})
    house(RS,6.4,10.8,19,{ends:[5,5],windows:[[[7.4,.6,1.9,5]],[[7.4,.6,1.9,4]],[[7.4,.6,1.9,5]],[[7.4,.6,1.9,4]]],dormers:3,chimneys:1})
    made(ROUGH,ASHLAR,()=>k.cone(-19.6,30.3,2.4,2.4,13,16.5,16));cone(-19.6,30.3,2.4,16.5,25,{n:16})
  })

  /* The round towers on the side of the hill, from about 1450 on */
  const [bx,bz]=BELL,[ax,az]=APOTHECARY,KRAUT=[62.06,34.72,12.35]
  during(1490,1548,()=>{cone(bx,bz,9,11.3,26);slits(bx,bz,9,[[60,6],[120,3],[350,5],[290,2],[20,0]])})
  during(1490,1599,()=>{made(ROUGH,RUBBLE,()=>k.cone(ax,az,9.4,9.4,8.9,13.2,40));slits(ax,az,9.4,[[30,10.4],[80,10.4],[130,10.4],[180,10.4],[340,10.4],[290,10.4]]);cone(ax,az,9.4,13.2,28)})
  during(1490,1692,()=>{const [x,z,r]=KRAUT;made(ROUGH,RUBBLE,()=>k.cone(x,z,r,r,-16,18,48));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.25,r+.25,17.6,18.05,48))})
  during(1490,1599,()=>{const [x,z,r]=KRAUT;made(ROUGH,RUBBLE,()=>k.parapet(arc(x,z,r+.1,0,360,40),18,{thick:.8,breast:1,high:1,merlon:1.9,gap:1.1,loops:false}));cone(x,z,10.6,19.4,35,{lip:.2})})
  during(1490,1692,()=>{wall([34.5,-69],[56,-33],1.6,-16,-2.6);wall([70,-12],[73.5,24],1.6,-17,-2.6)})
  // Around 1600: a hood and rooms with an outlook in place of the points.
  during(1600,1692,()=>{
    const [x,z,r]=KRAUT;made(ROUGH,RUBBLE,()=>k.parapet(arc(x,z,r+.1,0,360,40),18,{thick:.8,breast:.9,high:.7,merlon:1.9,gap:.9,loops:false}))
    for(const t of [100,150,210,30]){const g=sideOf(x,z,r-.3,t,2),[a,b]=g.at(1);made(ROUGH,ASHLAR,()=>k.cone(a,b,.95,.95,15.6,20.4,10));loose(SLATES,SLATE,()=>k.cone(a,b,1.15,0,20.4,22.8,10))}
    const o=arc(x,z,8,22.5,382.5,8),ops=o.flatMap((a,i)=>{const g=F(o[(i+1)%8],a);return pane(g,g.long/2,19.5,.8,2.2,{n:2,bars:[2,3]})});made(LIME,PLASTER,()=>k.solid(o,18,23.2,{openings:ops}));cupola(x,z,[[8.8,23],[8.5,25],[7.3,28.4],[4.9,31.6],[2,33.8],[.5,35],[.05,37]],{ink:SLATES});m.finial(x,37,z,2)
    glassy(ax,az,8.5,9.2,18.6);cupola(ax,az,[[10,18.7],[9.8,20.6],[9,23.6],[7.3,26.6],[4.6,29],[1.8,30.6],[.5,31.6],[.05,33.6]],{n:24,turn:0,ink:SLATES});m.finial(ax,33.6,az,2)
    for(let i=0;i<8;i++){const t=i*45+20,g=sideOf(ax,az,9.3,t,2),[a,b]=g.at(1);hat(a,b,t,21.4,3.5)}
  })
  function glassy(x,z,r,y0,y1,n=24){loose('#363e45',GLASS,()=>k.cone(x,z,r,r,y0,y1,n))}

  /* The bell tower: a lantern in steps, a curved hood, a tall one of several storeys, a plain one */
  const lantern=(r,y0,y1)=>{const o=arc(bx,bz,r,22.5,382.5,8),ops=o.flatMap((a,i)=>{const g=F(o[(i+1)%8],a);return [[g.at(g.long/2),y0+(y1-y0)*.25,'round',g.long*.5,(y1-y0)*.55,.25,'pane']]});made(RED,ASHLAR,()=>k.solid(o,y0,y1,{openings:ops}));loose(TRIM,PLAIN,()=>k.solid(grow(o,.25),y1-.25,y1+.05))}
  during(1549,1600,()=>{cupola(bx,bz,[[8.3,22.6],[7.6,24],[5.2,25.6],[4.2,26]],{ink:SLATES});lantern(4,25.6,30.6);cupola(bx,bz,[[4.6,30.6],[4.2,32.4],[2.8,34],[1,34.9],[.05,37]],{ink:SLATES});m.finial(bx,37,bz,2)})
  for(const [a,b] of [[1601,1692],[1700,1763]])during(a,b,()=>glassy(bx,bz,7,23.3,28.6,8))
  during(1601,1659,()=>{cupola(bx,bz,[[8.4,28.9],[8.2,30.6],[7.3,33.2],[5,35.6],[2.8,36.8],[2.2,37]],{ink:SLATES});lantern(1.9,36.8,40.6);cupola(bx,bz,[[2.4,40.6],[2.2,41.8],[1.2,43],[.4,43.7],[.05,45.5]],{ink:SLATES});m.finial(bx,45.5,bz,2.2)})
  during(1660,1692,()=>{
    const o=arc(bx,bz,8,22.5,382.5,8);for(let i=0;i<8;i++)m.balustrade(F(o[(i+1)%8],o[i]),.1,5.9,28.95,{h:1,every:3,step:.6,ink:TRIM});lantern(5.6,28.9,35);cupola(bx,bz,[[6.3,35],[6,36.4],[4.6,38.2],[2.8,39.2],[2.4,39.4]],{ink:SLATES});lantern(2.1,39.2,43.6)
    cupola(bx,bz,[[2.7,43.6],[2.8,44.8],[1.8,46.4],[.8,47.2],[.9,48.2],[.4,49.4],[.05,53]],{ink:SLATES});m.finial(bx,53,bz,2.4)
  })
  during(1700,1763,()=>{cupola(bx,bz,[[8.4,28.9],[7.4,31.2],[4,33.6],[1.2,35],[.05,37.4]],{ink:SLATES});m.finial(bx,37.4,bz,1.6)})
  // The armoury at its foot.
  during(1535,1692,()=>{
    const q=[[11.4,-57.4],[6.9,-63.7],[18.6,-82.3],[24.5,-83.4],[25.5,-62.5]],a=[14.5,-65.5],b=[21.5,-76.5],y=1.4,top=9.5;made(LIME,PLASTER,()=>k.solid(q,-6,y,{openings:[F(q[2],q[1]),F(q[3],q[2])].flatMap(f=>steps(1,f.long-1,Math.round(f.long/4)).map(u=>[f.at(u),-2.6,'rect',.7,1.1,.4,'dark']))}))
    const o=grow(q,.4).map(c=>P(c,y-.4)),A=P(a,top),B=P(b,top);k.using({ink:SLATES,kind:SLATE,loose:'roof'},()=>{slope(o[0],o[1],A);slope(o[1],o[2],B,A);slope(o[2],o[3],B);slope(o[3],o[4],A,B);slope(o[4],o[0],A)})
  })

  /* Louis V, 1508 to 1544: the thick tower, walls to the west and south, a ring of new houses */
  const [tx,tz,tr]=[-89.38,-18.88,14.15]
  during(1533,1692,()=>{made(ROUGH,ASHLAR,()=>k.cone(tx,tz,tr,tr,-28,8.9,56));loose(TRIM,PLAIN,()=>{for(const y of [-8.5,8.5])k.cone(tx,tz,tr+.22,tr+.22,y,y+.5,56)})})
  during(1533,1615,()=>{const r=tr+.35,o=arc(tx,tz,r,0,360,24);made(LIME,PLASTER,()=>k.solid(o,8.9,12.8,{openings:o.map((a,i)=>[mid(a,o[(i+1)%24]),9.9,'round',1.7,2.1,.6,'dark'])}));cone(tx,tz,tr,12.8,33,{lip:1,n:24})})
  during(1616,1692,()=>{
    const o=arc(tx,tz,13.2,11.25,371.25,16),ops=o.flatMap((a,i)=>{const g=F(o[(i+1)%16],a);loose(TRIM,PLAIN,()=>{block(g,-.05,g.long+.05,17.8,18.4,.35);block(g,-.05,g.long+.05,9.4,9.9,.2)});m.quoins(g,0,9.9,17.8,{w:.5,h:.8,out:.06});return pane(g,g.long/2,10.6,.95,5.4,{n:2,gap:.2,frame:.25,bars:[2,6]})})
    made(LIME,PLASTER,()=>k.solid(o,8.9,18.4,{openings:ops}));cupola(tx,tz,[[14,18.2],[12.4,20.4],[10.6,23.4],[.05,45]],{n:16,turn:11.25,ink:SLATES});m.finial(tx,45,tz,3);for(let i=0;i<8;i++){const t=i*45+22.5,a=t/57.2958;hat(tx+Math.sin(a)*10.4,tz-Math.cos(a)*10.4,t,23.8,2.05)}
  })
  // The gate tower with its steep roof, the walls with roofed walks.
  during(1541,1717,()=>{const turn=F(GATE[0],GATE[1]).turn-45;cupola(-.75,54.6,[[10.3,24.2],[8.4,26.6],[1.7,41.5]],{n:4,turn,ink:SLATES});loose('#c9c3b4',PLAIN,()=>k.cone(-.75,54.6,.95,.95,41.3,44,8));cupola(-.75,54.6,[[1.4,44],[1,45.2],[.05,48.5]],{ink:SLATES});m.finial(-.75,48.5,54.6,2)
    for(const g of GATE.map((a,i)=>F(a,GATE[(i+1)%4]))){const [x,z]=g.at(g.long/2,-3.1);hat(x,z,g.turn+90,31,2.5)}})
  during(1530,1692,()=>{const q=[[6.4,53],[50,39.6],[49.2,34.7],[6.7,48.4]];made(ROUGH,RUBBLE,()=>k.solid(q,8,12.6));roof(q,12.6,16.4,{ends:[0,0]})})
  during(1525,1692,()=>{const [x,z]=[-33.86,55.73];made(ROUGH,RUBBLE,()=>k.cone(x,z,5.25,5.25,-3,1.2,32));slits(x,z,5.25,[[150,-1],[200,-1],[250,-1]]);cone(x,z,5.25,1.2,11);wall([-34.8,50.3],[-40.2,24.2],1.9,-7,-1.6,{cover:true});wall([-7.8,56],[-28.6,55.9],1.9,-4,.8,{cover:true})})
  // Wells, stables and kitchens stand measured in the south; here the wings to the east that are gone.
  during(1524,1692,()=>{
    const LU=[[35.2,-20.2],[39,-4.6],[58.5,-10],[52,-27.3]];house(LU,-7,16,26,{windows:[[[-2.6,.8,2,4],[3.6,.7,2.2,4],[10,.6,2.6,4,{n:3,kind:'round',frame:0}]],[[9.5,.7,2,4]],[[-1,.6,1.4,5],[4.6,.7,2,5],[10,.7,2.2,5]],[[10,.7,2,3]]],dormers:4,chimneys:3,quoins:true})
    made(RED,ASHLAR,()=>k.cone(34.8,-15.3,2.4,2.4,-6,21,18));slits(34.8,-15.3,2.4,[-2,2.5,7,11.5,16,19].map((y,i)=>[i%2?250:290,y,.6,1.3]));cone(34.8,-15.3,2.4,21,31,{n:16,lip:.35})
    house([[47.3,-7],[53.6,25.5],[65.4,22.5],[59,-9.8]],-8,7.2,15.5,{ends:[4,4],ink:ROUGH,kind:RUBBLE,windows:[[[3,.6,1.4,7]],[],[[-1,.5,1,7],[3.6,.6,1.4,7]]],dormers:4,chimneys:3})
    house([[39.4,-4.2],[42.6,12],[48.6,10.3],[45.6,-6.2]],-6,3.6,7.6,{ends:[2.5,2.5],windows:[[[-.4,.5,1.2,4]]],cover:[TILE,TILES],chimneys:1})
    house(grow([[-26.4,3.1],[-44,7],[-41.2,19.2],[-23.1,13.2]],-.25),-18,14.2,23.5,{windows:[[],[[-7,.7,1.5,3],[-1.5,1,3.2,2,{kind:'round',frame:0}],[5,.7,2,3],[10,.7,2,3]],[[-7,.6,1.4,4],[-1,1,3.2,3,{kind:'round',frame:0}],[5,.7,2,4],[10,.7,2,4]],[[10,.7,2,3]]],dormers:4,chimneys:2,quoins:true})
    const g=F([-44,7],[-41.2,19.2]);loose(TRIM,PLAIN,()=>block(g,.6,g.long-.6,3.6,3.9,1.1));m.balustrade(g,.6,g.long-.6,3.9,{h:.9,out:.95,ink:TRIM})
  })
  during(1524,1555,()=>{
    // Before Ottheinrich built, older houses stood along the wall to the hill. Their shape is a guess.
    house([[24.5,-41],[33.4,-21.5],[46,-28.5],[37,-49]],-7,4.4,12.5,{timber:.6,ends:['timber','timber'],windows:[[[-3,.6,1.4,5],[1.8,.55,1.4,6]],[[1.8,.55,1.4,4]],[[1.8,.55,1.4,6]],[[1.8,.55,1.4,4]]],dormers:4,chimneys:2});wall([37.6,-57.6],[52.6,-30.8],2.4,-9,1.6)
  })
  // The ladies' wing over the king's hall: walls of the hall, then two storeys and a steep roof that are lost.
  const FZ=[[-11.3,-6.1],[-28,-39.8],[-45,-31.3],[-28.4,2.3]],hall=[...[3,8,13,17.4].map(u=>[HALL.at(u),-2.6,'segment',1.7,3.8,.32,'pane']),...[2.4,5.6].map(u=>[HALLS.at(u),-2.4,'segment',1.3,3,.32,'pane'])]
  during(1520,1693,()=>made(LIME,PLASTER,()=>k.solid(FZ,-18,3.6,{openings:[...hall,...rows(F(FZ[1],FZ[2]),[[-1.6,.6,2.2,4],[-7,.5,1.2,4]])]})))
  during(1520,1692,()=>{
    house(FZ,3.6,11,21,{ends:[7,7],windows:[[[4.3,.65,2,8],[7.9,.65,1.9,9]],[[4.3,.65,2,5],[7.9,.65,1.9,5]],[[4.3,.65,2,8],[7.9,.65,1.9,8]],[[4.3,.65,2,4],[7.9,.65,1.9,4]]],dormers:6,chimneys:4})
    for(const u of [6,15]){const f=F(FZ[0],FZ[1]),q=[f.at(u-1.4,1.3),f.at(u+1.4,1.3),f.at(u+1.4,-.1),f.at(u-1.4,-.1)];loose(TRIM,PLAIN,()=>block(f,u-1.5,u+1.5,3.2,3.9,1.4,-.1,.2));made(RED,ASHLAR,()=>k.solid(q,3.9,10.4,{openings:[4.8,8].flatMap(y=>pane(f.part(0,f.long,1.3),u,y,.6,1.7,{n:3,gap:.14,bars:null}))}));roof([q[0],q[1],q[2],q[3]],10.4,12.6,{hip:[1.2,1.2],over:.15})}
  })
  // The wall between the ladies' wing and the thick tower, before the English wing rose on it.
  during(1526,1614,()=>{const f=ENGLISH,L=f.long,q=[f.at(0),f.at(L),f.at(L,-1.4),f.at(0,-1.4)];made(ROUGH,ASHLAR,()=>k.solid(q,-21,5));made(ROUGH,ASHLAR,()=>{for(const u of steps(0,L,14))k.solid([f.at(u-.8),f.at(u+.8),f.at(u+.8,-.6),f.at(u-.8,-.6)],5,6.6);const v=VALLEY;for(const u of steps(0,v.long,10))k.solid([v.at(u-.8),v.at(u+.8),v.at(u+.8,-.6),v.at(u-.8,-.6)],3.6,5.2)})})
  during(1590,1692,()=>house([CASK.at(0),CASK.at(CASK.long),[-56,-41.7],[-50.2,-28.9]],3.5,8.6,16.5,{ends:[4,'step'],windows:[[[4.6,.7,2,3]],[[4.6,.7,2,3]],[[4.6,.7,2,3]]],dormers:3,chimneys:1}))

  /* Frederick II: the hall of mirrors with its roof, which burned in 1764 */
  const SA=[[6.8,-44.1],[35.6,-58.6],[31.6,-65.8],[3.2,-51.4]]
  for(const [a,b,top] of [[1549,1692,22.5],[1700,1763,21]])during(a,b,()=>house(grow(SA,-.2),-9,14.4,top,{windows:[[],[],[[8.2,.8,2.6,7]],[]],dormers:a<1600?5:0,chimneys:2,ink:'#c3ac93'}))

  /* Ottheinrich's wing with its great gables, from 1660 with a long roof and small ones, from 1700 with a plain one */
  const C=OTTO.court,E=OTTO.field,D=22.1,lit=(a,b)=>during(a,b,()=>{for(const [f,g] of [[C,.8],[E,.8]]){glass(f,.6,f.long-.6,7.2,10.3,-g);glass(f,.6,f.long-.6,12,15,-g)}})
  lit(1556,1692);lit(1700,1763)
  during(1556,1659,()=>{for(const [a,b] of [[1.2,16.4],[16.4,31.6]]){const c=(a+b)/2,h=(b-a)/2,q=[C.at(b,-.5),C.at(b,-D+.5),C.at(a,-D+.5),C.at(a,-.5)];roof(q,16.9,28,{over:0,ends:[0,0]});scrolled(C,c,h-.3,16.8,30.5,{statues:true});scrolled(E,E.long-c,h-.3,16.8,30.5);for(const f of [F(q[0],q[1]),F(q[2],q[3])])for(const u of [5,10.5,16]){const [x,z]=f.at(u,-2.6);hat(x,z,f.turn+90,16.9+2.6*11.1/h,11.1/h)}}})
  const OQ=[C.at(1),C.at(31.6),C.at(31.6,-D),C.at(1,-D)]
  during(1660,1692,()=>{roof(OQ,16.9,27.5,{ends:[-.3,-.3]});for(const f of [F(OQ[1],OQ[2]),F(OQ[3],OQ[0])])made(RED,ASHLAR,()=>m.steps(f,16.8,28,{n:8}));for(const [f,o] of [[C,0],[E,0]])for(const u of [6.6,16.4,26.2]){scrolled(f,u,3,16.8,24.6);behind(f,u,2.9,6.4,16.8,16.9,22.6)};for(const f of [F(OQ[0],OQ[1])])for(const u of [11.5,21.3]){const [x,z]=f.at(u,-3);hat(x,z,f.turn+90,16.9+3*.96,.96)}})
  during(1700,1763,()=>roof(OQ,16.9,24,{hip:[7,7]}))

  /* The English wing with its roof and gables, and the stair tower beside it */
  during(1615,1692,()=>{
    const S=ENGLISH,L=S.long,V=VALLEY,y=13.4,top=25,A=S.at(-.2,.5),B=S.at(L,.5),N=V.at(-.2,.5),M=V.at(V.long,.5),R=mid(mid(A,M),mid(B,N),.03),Q=mid(mid(A,M),mid(B,N),.78)
    made(LIME,PLASTER,()=>k.solid([V.at(0),V.at(V.long),V.at(V.long,-1.4),V.at(0,-1.4)],10.8,y));const [a,b,n,w]=[A,B,N,M].map(c=>P(c,y)),r=P(R,top),q=P(Q,top)
    k.using({ink:SLATES,kind:SLATE,loose:'roof'},()=>{slope(a,b,q,r);slope(n,w,r,q);slope(w,a,r);slope(b,n,q)});glass(S,.5,L-.5,5.2,10.7,-.7);glass(V,.5,V.long-.5,4.6,9.2,-.75)
    for(const [u0,u1] of [[6.6,16],[20.4,28.8]]){const c=(u0+u1)/2,h=(u1-u0)/2;glass(S,u0+.2,u1-.2,14.8,17.7,-.55);scrolled(S,c,h-.2,19.1,25.6,{ink:'#c39c8a'});behind(S,c,h-.1,8.5,13.4,18.9,24)}
    for(const u of [2.6,18.2,32]){const [x,z]=S.at(u,-2.2);hat(x,z,S.turn+90,y+2.6,1.3)}
    made(LIME,PLASTER,()=>k.cone(-45.6,-28.2,2.1,2.1,10,25.5,16));cupola(-45.6,-28.2,[[2.5,25.5],[2.3,27],[1.2,28.4],[.7,28.9],[.6,30],[.05,32]],{ink:SLATES});m.finial(-45.6,32,-28.2,1.4)
  })

  /* Frederick's wing: burned out, then under a plain roof until 1897 */
  const FQ=[FRED.at(0),FRED.at(FRED.long),FRED.at(FRED.long,-DEEP),FRED.at(0,-DEEP)]
  during(1693,1693,()=>{const o=grow(FQ,-.45);made('#8d7468',RUBBLE,()=>k.solid(o,-6,13.4,{holes:[grow(o,-1.1)],under:false}));made('#5d534d',EARTH,()=>k.lid(grow(FQ,-1),8))})
  during(1694,1896,()=>roof(FQ,13.7,20.5,{hip:[6,6]}))
  // The hall in the south of Rupert's house has a glass roof only today.
  during(1693,1950,()=>made('#8f7d70',RUBBLE,()=>k.solid(grow(RS,-.1),9,10.8)))
  // Fallen masonry in the halls right after the mines.
  during(1693,1693,()=>{made('#6d625b',EARTH,()=>k.lid(grow(FZ,-.2),3.7));made('#8d7468',RUBBLE,()=>FZ.forEach((a,i)=>{const f=F(a,FZ[(i+1)%4]),n=Math.round(f.long/3);for(let j=0;j<n;j++){const h=[2.6,.8,3.4,1.5,.3,2][(j*5+i)%6];k.solid([f.at(f.long*j/n),f.at(f.long*(j+.8)/n),f.at(f.long*(j+.8)/n,-.9),f.at(f.long*j/n,-.9)],3.6,3.6+h)}}))})

  /* The works against guns under Charles Louis and Charles, below the bell tower */
  during(1675,1692,()=>{const [x,z,r]=[29,-139,7.5];made(ROUGH,ASHLAR,()=>k.cone(x,z,r+.6,r,-50,-17,36));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.25,r+.25,-17.4,-17,36));slits(x,z,r+.1,[[0,-24],[50,-22],[310,-26],[100,-28],[20,-32],[270,-21]]);cupola(x,z,[[8.1,-17],[7,-14.8],[4.6,-13.4],[4.3,-12.4],[.05,-11]],{n:16,ink:SLATES})})

  /* The great garden of Salomon de Caus, 1616 to 1619. The terraces are those of today, the beds stand in place of the lost pattern. The wars left it to run wild. */
  during(1616,1650,()=>{
    const FLOWERS=['#a8525c','#b98a3c','#7d5a86','#c5b36a']
    const hedge=(ring,h=.6,w=.5)=>loose(HEDGE,LEAVES,()=>{const y=Math.min(...ring.map(q=>ground(...q)));k.band(ring,0,k.lengthOf(ring),-w,0,y-.4,y+h)})
    const lay=(x0,z0,x1,z1,ink,up=.12,kind=EARTH)=>loose(ink,kind,()=>{const n=Math.ceil((x1-x0)/9),e=Math.ceil((z1-z0)/9);for(let i=0;i<n;i++)for(let j=0;j<e;j++){const [a,b]=[x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n],[c,d]=[z0+(z1-z0)*j/e,z0+(z1-z0)*(j+1)/e],q=(x,z)=>[x,ground(x,z)+up,z];k.quad(q(a,d),q(b,d),q(b,c),q(a,c))}})
    /** nx by nz beds between paths: hedges around flowers, with a clipped tree in the middle. */
    function beds(x0,z0,x1,z1,nx,nz,path=2.4){
      lay(x0-1,z0-1,x1+1,z1+1,GRAVEL);const w=(x1-x0+path)/nx-path,d=(z1-z0+path)/nz-path
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
        const x=x0+i*(w+path),z=z0+j*(d+path),r=(e)=>[[x+e,z+e],[x+e,z+d-e],[x+w-e,z+d-e],[x+w-e,z+e]],[cx,cz]=[x+w/2,z+d/2],y=ground(cx,cz);hedge(r(0));lay(x+.5,z+.5,x+w-.5,z+d-.5,(i+j)%2?'#6d8a4a':'#7b9455',.2,LEAVES)
        if(Math.min(w,d)>6){loose(FLOWERS[(i+j*3)%4],LEAVES,()=>{for(const [a,b] of [[.27,.27],[.73,.27],[.73,.73],[.27,.73]])k.cone(x+w*a,z+d*b,Math.min(w,d)*.15,Math.min(w,d)*.13,ground(x+w*a,z+d*b)-.2,ground(x+w*a,z+d*b)+.42,8)})}
        loose('#3f5c34',LEAVES,()=>k.cone(cx,cz,.75,.05,y,y+2.6,7))
      }
    }
    const basin=(x,z,r)=>{const y=ground(x,z);loose('#b9ab97',PLAIN,()=>{k.cone(x,z,r,r,y-.3,y+.6,18);k.cone(x,z,.5,.3,y+.5,y+2,8);k.cone(x,z,.4,1.1,y+2,y+2.4,10)});loose('#6f8f90',GLASS,()=>k.cone(x,z,r-.35,r-.35,y+.6,y+.64,18));m.figure(x,y+2.4,z,1.5,{ink:'#8a8378',arm:true,n:6})}
    beds(109,8,146,60,3,4);beds(150,8,187,60,3,4);basin(148.3,33.5,2.6);beds(128,-31,190,-13,5,2);basin(159,-10.3,1.6)
    beds(84,-14,98,58,1,6);beds(106,79,184,95,8,2)
    // The arm to the north: rings around a statue, a maze, beds in squares.
    beds(200,-4,217,56,2,6);beds(201,-104,218,-70,2,3)
    for(const [z,n] of [[-122,4],[-148,5]]){lay(200,z-11,220,z+11,GRAVEL);for(let i=1;i<=n;i++)hedge(arc(210,z,i*9.6/n,8,352,20),.7,.4);if(n===4)basin(210,z,1);else p.tree(210,z,{h:4,kind:'cypress'})}
    beds(201,-184,218,-164,2,2)
    // A pavilion of trellis where the paths meet.
    {const [x,z]=[128.3,34],y=ground(x,z);loose('#5a6f44',LEAVES,()=>{for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.cos(a)*2.6,z+Math.sin(a)*2.6,.22,.22,y,y+3,6)}k.cone(x,z,3.1,2.9,y+2.9,y+3.4,12);k.cone(x,z,2.9,.2,y+3.4,y+5.6,12)})}
    // The rampart to the west as a garden for pleasure, with a long house at its end.
    beds(-88,6,-66,30,2,2);beds(-88,34,-66,74,2,3);basin(-77,32,1.4)
  })
  during(1616,1692,()=>house([[-90,91.5],[-69,89],[-70,81],[-91,83.5]],-3,4.5,9,{ends:['step','step'],windows:[[[.4,.6,2,6]],[],[[.4,.6,2,6]]]}))
  // The long terrace wall on arches in front of the northern arm still stands.
  const T=F([194,-190],[199,-86]);k.using({span:[1616,1e4],ink:ROUGH,kind:RUBBLE},()=>k.solid([T.at(0),T.at(T.long),T.at(T.long,-4),T.at(0,-4)],-18,-.5,{openings:steps(2,T.long-2,14).map(u=>[T.at(u),-11,'round',4.6,8.8,2.6,'dark'])}))

  /* What the mines left at the tower of 1693, as it stands and lies today */
  k.using({span:[1693,1e4]},()=>{
    const [x,z,r]=KRAUT,f=F([58.2,40.6],[68,37.3]),ops=[];for(const [y,h] of [[-1.4,5],[6.2,5.4],[12.4,.1]])if(h>1)for(const u of [f.long*.27,f.long*.73])ops.push([f.at(u),y,'round',f.long*.38,h,3.4,'dark'])
    made(ROUGH,RUBBLE,()=>front(k,f,[[0,-13],[f.long,-13],[f.long,17],[f.long*.7,17.6],[f.long*.4,16.4],[0,17.3]],ops));loose(TRIM,PLAIN,()=>{for(const o of ops)m.arch(f,(o[0][0]-f.at(0)[0])*f.d[0]+(o[0][1]-f.at(0)[1])*f.d[1],o[1],o[1]+o[4]-o[3]/2,o[3]/2,.4,.1,12);for(const y of [5.4,12.2])block(f,0,f.long,y,y+.5,.12)})
    made('#8f8478',RUBBLE,()=>k.lid(arc(x,z,6.4,0,360,24),16.9))
    // Stumps of the eight-sided top.
    const o=arc(x,z,7.4,22.5,382.5,8);made(ROUGH,ASHLAR,()=>{for(const [i,h] of [[3,2.4],[4,3],[5,3.4],[6,2.6],[7,3.2]]){const g=F(o[(i+1)%8],o[i]);k.solid([g.at(.1),g.at(g.long-.1),g.at(g.long-.1,-.7),g.at(.1,-.7)],17.8,18+h,h>2.8?{openings:[[g.at(g.long/2),18.9,'rect',1.2,h-1.6,.35,'dark']]}:{})}})
    loose(TRIM,PLAIN,()=>{for(const u of [.6,5,9.3]){const [a,b]=f.at(u,-.8);k.box(frame(a,b,f.turn),.8,.8,16.5,20.4+u%2);k.box(frame(a,b,f.turn),1,1,20.2+u%2,20.6+u%2)}})
    // The shell that slid into the moat, still in one piece.
    const lean=.6,B=2.62,at=(t,h,e)=>{const rr=r-e,out=rr*Math.cos(t)-r,s=rr*Math.sin(t),q=24+out*Math.cos(lean)-h*Math.sin(lean),y=-15.5+h*Math.cos(lean)+out*Math.sin(lean);return [x+Math.sin(B)*q+Math.cos(B)*s,y,z-Math.cos(B)*q+Math.sin(B)*s]}
    const n=7,W=.5,H=i=>[13.6,16.4,17.6,17,18,15.4,14.4,11.6][i],a=i=>-W+2*W*i/n;made(ROUGH,ASHLAR,()=>{for(let i=0;i<n;i++){const [s,t,h,g]=[a(i),a(i+1),H(i),H(i+1)],O=[at(s,0,0),at(t,0,0),at(t,g,0),at(s,h,0)],I=[at(s,0,4.6),at(t,0,4.6),at(t,g-1.6,4.6),at(s,h-1.4,4.6)],both=(a,b,c,d)=>k.quad(d,c,b,a)
      both(O[0],O[1],O[2],O[3]);k.using({kind:RUBBLE},()=>{both(I[1],I[0],I[3],I[2]);both(O[3],O[2],I[2],I[3]);if(!i)both(I[0],O[0],O[3],I[3]);if(i===n-1)both(O[1],I[1],I[2],O[2])})}})
  })
}
