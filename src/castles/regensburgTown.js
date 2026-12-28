import {F,spot} from './timber.js'
import {mason} from './facade.js'
import {abbey} from './abbey.js'
import {area,ASHLAR,GLASS,outline,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within} from './kit.js'

// Landmarks of Regensburg's old town beside the cathedral and the bridge: house towers, town hall, Porta Praetoria, churches. Their walls and
// roofs are the measured ones; here stand the colours, windows, clocks, arches and paintings that photographs show.
const RED='#a2543c',DARK='#5a4a44',LIME='#c9c0a8',WHITE='#ece8dd'
/** Colours for oldTown(): a place inside the house and its look. */
export const STYLES=[
  [105,-152,{wall:'#cdd3b4',floors:2,roof:'#7d5140'}],[82.6,-168.2,{wall:'#c98d6c',floors:3,roof:'#7a4c3d'}],[68,-162,{wall:'#dcb765',floors:4,roof:DARK}],[128,-136,{wall:'#e6dfcf',floors:1,roof:'#8f4f3b'}],
  // Town hall: tower, old and new wing.
  [-79,-66,{wall:'#dfcda2',kind:PLASTER,roof:DARK}],[-86,-90,{wall:WHITE,floors:4,roof:'#6b4c41'}],[-79,-76,{wall:WHITE,floors:4,roof:'#6b4c41'}],[-95,-92,{wall:WHITE,floors:4,roof:'#6b4c41'}],[-112,-50,{wall:'#d9b981',floors:3,roof:'#8d4a38'}],
  // House towers.
  [-34,41,{wall:LIME,kind:ASHLAR,roof:RED}],[15,-32,{wall:'#d3958c',kind:PLASTER,roof:'#77756f'}],[56,-29,{wall:'#d8cdb4',kind:PLASTER,roof:RED}],[132,-15,{wall:'#e2dac6',kind:PLASTER,roof:RED}],[282,61,{wall:'#b7ad97',kind:RUBBLE,roof:'#9d4f39'}],
  [50,-50,{wall:WHITE,kind:PLASTER,roof:'#8a8882'}],
  // Bishop's court with the Roman gate.
  [168,-48,{wall:'#ebe8df',floors:4,roof:'#8f4c38'}],
  // Churches and monasteries.
  [42,152,{wall:'#e8e1cf',kind:PLASTER,roof:RED}],[274,157,{wall:'#ddd4c0',kind:PLASTER,roof:RED}],[326,151,{wall:'#f0ece0',kind:PLASTER,roof:RED}],[-540,119,{wall:'#cec7b5',kind:ASHLAR,roof:'#52524f',slate:true}],[-553,107,{wall:'#7f9f99',kind:GLASS,roof:'#8d918d',slate:true}],
  [-379,179,{wall:'#dcd2bb',kind:PLASTER,roof:'#9a4e39'}],[-295,142,{wall:'#e8d9ae',kind:PLASTER,roof:'#9a4e39'}],[372,23,{wall:'#e6dcc6',kind:PLASTER,roof:RED}],[372,117,{wall:'#ddd0b6',kind:PLASTER,roof:'#94503c'}],[-184,487,{wall:'#e6decb',kind:PLASTER,roof:'#94503c'}],
  [-177,431,{wall:'#c6bb9f',kind:ASHLAR,roof:'#5f8a78',slate:true}],[16,402,{wall:'#c5bba2',kind:RUBBLE,roof:RED}],[485,165,{wall:'#ded4bf',kind:PLASTER,roof:'#94503c'}],[249,-552,{wall:'#ead9ae',kind:PLASTER,roof:'#94503c'}],[257,52,{wall:'#e3d5b0',kind:PLASTER,roof:RED}],[-228,576,{wall:'#e8dab6',floors:3,roof:'#94503c'}],
  [474,-45,{wall:'#b6bab7',floors:1,roof:'#a2a7a5',slate:true}],
  [-226,-24,{wall:'#cfc3a8',kind:PLASTER,roof:'#8a8882'}],
]
/** Windows of church walls: a place inside, sill above the ground, width, height, distance, form. */
const HALLS=[[-379,179,5,1.9,11,6.5,'pointed'],[485,165,5,2,10,6.5,'pointed'],[42,152,6,1.8,9,5,'round'],[-295,142,7,2,8,6,'round'],[326,151,6,1.7,5,5.5,'round'],[372,117,6,2.2,6,7,'round'],[372,23,5,1.6,3.6,5.5,'round'],[-540,119,11,1.1,2.6,4.6,'round'],[249,-552,6,2,5.5,6,'round'],[257,52,4.5,1.5,4.6,5,'pointed'],[-184,487,7,1.8,4.5,6,'round']]
const rect=(...p)=>p

export function landmarks(k,ground,data){
  const m=mason(k),a=abbey(k,ground),{loose,item,block,ledge}=a
  const middleOf=r=>r.reduce(([x,z],p)=>[x+p[0]/r.length,z+p[1]/r.length],[0,0])
  const sides=(r,x,z)=>{let nx=0,nz=0;r.forEach((p,i)=>{const q=r[(i+1)%r.length];nx+=(p[1]-q[1])*(p[2]+q[2]);nz+=(p[0]-q[0])*(p[1]+q[1])});const l=Math.hypot(nx,nz)||1;return [nx/l,nz/l,((r[0][0]-x)*nx+(r[0][2]-z)*nz)/l,l]}
  /** The faces of a tower, each seen from outside and moved to the measured wall next to it. */
  const around=r=>{
    const [x,z]=middleOf(r),walls=data.filter(b=>b.foot[0]&&Math.abs(b.points[0][0]-x)<60&&Math.abs(b.points[0][2]-z)<60).flatMap(b=>b.faces.filter(f=>f[0]===1||f[0]===3).filter(([,[q]])=>q.some(p=>Math.hypot(p[0]-x,p[2]-z)<12)).map(([,[q]])=>sides(q,x,z)))
    return r.map((p,i)=>{
      const q=r[(i+1)%r.length],a=F(p,q),f=a.n[0]*((p[0]+q[0])/2-x)+a.n[1]*((p[1]+q[1])/2-z)>0?a:F(q,p),d=(f.at(0)[0]-x)*f.n[0]+(f.at(0)[1]-z)*f.n[1]
      const best=walls.filter(w=>w[3]>8&&w[0]*f.n[0]+w[1]*f.n[1]>.985&&Math.abs(w[2]-d)<1.3).sort((v,w)=>w[3]-v[3])[0];if(!best)return f
      const on=([u,v])=>{const e=best[2]-(u-x)*best[0]-(v-z)*best[1];return [u+best[0]*e,v+best[1]*e]};return F(on(f.at(0)),on(f.at(f.long)))
    })
  }
  /** A window before a wall: glass, a frame, n lights. */
  const win=(f,u,y,w,h,{kind='rect',n=1,ink='#d9d1bd',glass='#39434a',rim=.16,o=0}={})=>{
    const ring=outline(kind,w,h),big=outline(kind,w+rim*2,h+rim),e=ring.length,top=y+h*(kind==='rect'?1:.8),p=([x,v],d)=>spot(f,u+x,d+o,y+v)
    loose(glass,GLASS,()=>k.polygon(ring.map(q=>p(q,.05))))
    loose(ink,PLAIN,()=>{for(let i=1;i<e;i++){const j=(i+1)%e;k.quad(p(big[i],.09),p(big[j],.09),p(ring[j],.09),p(ring[i],.09))}block(f,u-w/2-rim,u+w/2+rim,y-.16,y,.14+o,o-.05);for(let i=1;i<n;i++){const c=u-w/2+w*i/n;k.quad(spot(f,c-.07,.1+o,y),spot(f,c+.07,.1+o,y),spot(f,c+.07,.1+o,top),spot(f,c-.07,.1+o,top))}})
  }
  /** Rows of windows on some faces of a tower: [y, how many, width, height, options]. */
  const rows=(faces,list)=>{for(const f of faces)for(const [y,c,w,h,o] of list)for(let i=0;i<c;i++)win(f,f.long*(i+.5+(c>1?(i-(c-1)/2)*-.1:0))/c,y,w,h,o)}
  const twin={kind:'round',n:2},disc=(f,u,y,r,o,ink)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>spot(f,u+Math.cos(i*.31416)*r,o,y+Math.sin(i*.31416)*r))))
  const clock=(f,u,y,r,ink='#efe9da',core='#2f4668')=>{disc(f,u,y,r,.05,ink);disc(f,u,y,r*.66,.07,core);const p=(t,q)=>spot(f,u+Math.sin(t)*q,.1,y+Math.cos(t)*q);loose('#2b2b2b',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(p(i*.5236,r*.74),p(i*.5236,r*.92),.12,.03)});loose('#d9b04e',PLAIN,()=>{k.beam(p(-1.1,0),p(-1.1,r*.8),.13,.04);k.beam(p(.9,0),p(.9,r*.55),.17,.04)})}

  item(['Town hall tower','Rathausturm'],['The tower is 55 metres high and belongs to the oldest part of the town hall, begun in 1245.','Der Turm ist 55 Meter hoch und gehört zum ältesten Teil des Rathauses, der 1245 begonnen wurde.'],()=>{
    const f=around(rect([-75.5,-61.3],[-74.1,-72.3],[-81.9,-72.9],[-83.5,-62.6]));for(const g of f){ledge(g,40.4,0,g.long,{h:.5,out:.3});ledge(g,25.4);clock(g,g.long/2,33.6,2.5)}
    rows(f,[[37.8,3,.6,.9],[27,1,2,3.4,{kind:'pointed',n:2}],[19.5,1,.9,1.5]]);a.tip(-79,47.3,-67.3,1.6)
  })
  item(['Imperial Hall','Reichssaal'],['Built about 1320 to 1330 for dancing and feasts. From 1663 to 1806 the Perpetual Diet of the Holy Roman Empire met here.','Um 1320 bis 1330 für Tanz und Feste gebaut. Von 1663 bis 1806 tagte hier der Immerwährende Reichstag des Heiligen Römischen Reichs.'],()=>{
    // The hall's front to the square, with the oriel, on a plain wall of its own.
    const f=F([-101.1,-41.6],[-105.4,-60.3]),c=f.long*.55;loose('#d9b981',PLASTER,()=>block(f,0,f.long,.5,12.4,.12,-.6));for(const q of [-8,-3,3.4,7])win(f,c+q,1.2,1.5,2.4,{kind:'round',o:.12})
    for(const q of [-8,-4.6,4,7])win(f,c+q,6.4,1.8,4.2,{kind:'rect',n:2,o:.12});k.using({ink:'#c5b48e',kind:PLASTER},()=>{const r=[f.at(c-1.9,-.3),f.at(c+1.9,-.3),f.at(c+1.2,1.7),f.at(c-1.2,1.7)];k.solid(r,5.2,11);loose(DARK,TILES,()=>r.forEach((p,i)=>{const q=r[(i+1)%4],t=[[p[0],11,p[1]],[q[0],11,q[1]],f.at(c,.1).toSpliced(1,0,14)];k.polygon(t);k.polygon([...t].reverse())}));loose('#b7a680',PLAIN,()=>k.cone(...f.at(c,.6),.3,1.5,3.4,5.2,8))});const g=F(f.at(c-1.2,1.72),f.at(c+1.2,1.72));win(g,1.2,6.6,1.7,3.2,{kind:'pointed',n:3})
  })
  item(['Golden Tower','Goldener Turm'],['About 50 metres high, with nine storeys: the tallest of the house towers. In the 13th century the merchants of Regensburg built more than 60 of them, as in Italy.','Etwa 50 Meter hoch, mit neun Geschossen: der höchste der Haustürme. Im 13. Jahrhundert bauten die Kaufleute von Regensburg über 60 davon, wie in Italien.'],()=>{
    const r=rect([-29.3,45],[-29,36.9],[-37.9,36.4],[-38.4,44.5]),f=around(r);for(const g of f){ledge(g,41.9,0,g.long,{h:.4,out:.3});ledge(g,37.3,0,g.long,{h:.35,out:.2,ink:'#b8ae96'})}
    rows(f,[[39.2,3,.8,1.5,{kind:'round'}],[32.4,1,1.7,2.4,twin],[27,1,1.8,2.5,twin],[21.2,1,1.9,2.7,twin],[15.6,1,2,2.9,twin]])
    for(const g of f){const c=g.long/2;loose('#e3ddcf',PLAIN,()=>block(g,c-.75,c+.75,42.4,45.2,-.3,-2.2));loose('#3b342e',PLAIN,()=>block(g,c-.35,c+.35,43,44.5,-.26,-.4));loose(RED,TILES,()=>{for(const s of [-1,1]){const q=[spot(g,c,-.1,46.6),spot(g,c+s*.95,-.1,45),spot(g,c+s*.95,-2.6,45),spot(g,c,-3.4,46.6)];k.quad(...(s>0?q.reverse():q))}})}
    a.tip(-33.9,51,40.6,1.5)
  })
  item(['Baumburg Tower','Baumburger Turm'],['A house tower of the 13th century with the open hall of a merchant above its gate.','Ein Hausturm des 13. Jahrhunderts, über dessen Tor sich die offene Loggia des Kaufmanns wölbt.'],()=>{
    const f=around(rect([18.4,-26.1],[10.6,-26.9],[11.6,-36.4],[19.5,-35.5])),n=f.find(g=>g.n[1]<-.8),c=n.long/2,o={kind:'pointed',ink:'#a7a08f'}
    win(n,c,27.2,1.1,1.9,o);win(n,c,23.6,1.2,2.1,o);win(n,c,20.6,1.2,1.5,{kind:'rect',n:2,ink:'#a7a08f'});win(n,c,16.4,2,2.2,{...o,n:3});win(n,c,11.8,2,2.6,{...o,n:3});for(const s of [-1,1])win(n,c+s*2.4,12,.6,1.7,o)
    win(n,c,6.6,5.2,3.6,{kind:'round',ink:'#a7a08f',rim:.35});win(n,c,1.5,4.6,3.4,{kind:'round',ink:'#a7a08f',rim:.35,glass:'#3a332c'});rows(f.filter(g=>g!==n),[[25,2,.8,1.5,o]]);m.balustrade(n,c-2.6,c+2.6,7,{h:.8,ink:'#b5ae9e',out:.2});for(const g of f)ledge(g,30.7,0,g.long,{ink:'#b59087'})
  })
  item(['Bräunel Tower','Bräunelturm'],['A house tower of about 30 metres near the Goliath House.','Ein etwa 30 Meter hoher Hausturm nahe dem Goliathhaus.'],()=>rows(around(rect([53,-23.8],[60.2,-24.1],[60,-34.8],[53,-34.9])),[[24.6,2,.8,1.5,{kind:'round'}],[20.4,2,.8,1.5],[16.2,1,1.4,2,twin]]))
  item(['Roman Tower','Römerturm'],['A tower of the 12th century on a high base of huge blocks. In spite of its name it is medieval. An arch joins it to the dukes’ court.','Ein Turm des 12. Jahrhunderts auf einem hohen Sockel aus gewaltigen Quadern. Trotz seines Namens ist er mittelalterlich. Ein Bogen verbindet ihn mit dem Herzogshof.'],()=>{const f=around(rect([275.3,67.1],[288.6,68.4],[290,54.8],[276.4,53.5]));for(const g of f){ledge(g,29.6);m.quoins(g,.05,1.5,29,{ink:'#c2b8a2',w:1.3,h:.85});m.quoins(g,g.long-.05,1.5,29,{ink:'#c2b8a2',w:1.3,h:.85})}rows(f,[[25.6,2,.9,1.7,{kind:'round'}],[17,1,.5,1.3]])})
  item(['Golden Cross','Goldenes Kreuz'],['An inn for emperors and kings on the Haidplatz, in a house with a tower of 31 metres.','Am Haidplatz: Herberge für Kaiser und Könige in einem Haus mit einem 31 Meter hohen Turm.'],()=>{const r=rect([-230.3,-26.6],[-228.6,-19.7],[-221.9,-21.8],[-223.6,-28.8]);k.using({ink:'#cfc3a8',kind:PLASTER},()=>k.solid(area(r)<0?r:[...r].reverse(),16,30.4));const f=around(r);rows(f,[[26,2,.7,1.4],[21.5,2,.7,1.4]]);loose('#cfc3a8',PLASTER,()=>{for(const g of f)for(let i=0;i<4;i++)block(g,i*g.long/3.6,i*g.long/3.6+g.long/7,30.2,31.3,.05,-.5)})})

  item(['Goliath House','Goliathhaus'],['A town castle of patricians, built about 1260. David and Goliath were painted on its front about 1573.','Eine Stadtburg von Patriziern, um 1260 gebaut. David und Goliath kamen um 1573 auf die Fassade.'],()=>{
    const g=F([67.1,-59.7],[44.4,-63]),f=g.part(0,g.long,.42),blue='#66788f',skin='#b97f5f',iron='#8b97a3'
    const poly=(ink,list,o=.05)=>loose(ink,PLAIN,()=>{const r=list.map(([u,y])=>[u,y]);k.polygon((area(r.map(([u,y])=>[u,y]))>0?r:r.reverse()).map(([u,y])=>spot(f,u,o,y)))}),limb=(ink,p,q,w,o=.07)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*w/2,(q[0]-p[0])/l*w/2];poly(ink,[[p[0]-n[0],p[1]-n[1]],[q[0]-n[0]*.8,q[1]-n[1]*.8],[q[0]+n[0]*.8,q[1]+n[1]*.8],[p[0]+n[0],p[1]+n[1]]],o)}
    loose(WHITE,PLASTER,()=>{block(f,0,12.6,-.6,17.3,0,-.7);block(f,12.6,f.long,-.6,24.6,0,-.7)})
    for(const [y,us] of [[5.1,[1.5,8.2,16.8]],[8.6,[1.9]],[12,[1.8,7.6]],[14.7,[1.8,7.6]]])for(const u of us)win(f,u,y,u===8.2?2.1:1.4,u===8.2?2.4:1.6,{n:2});win(f,8,8.7,2.8,1.8,{kind:'rect',n:3});win(f,15.6,8.5,1.7,1.6,{kind:'rect',n:2});for(const [u,y] of [[15.4,11.6],[18.8,11.6],[15,14.6],[18.6,14.6],[14.6,17.6],[18.4,17.6],[14.4,20.6],[18,20.6]])win(f,u,y,.9,1.4,{kind:'round'})
    for(const u of [3,10.4,17.6])win(f,u,.2,4.6,3,{kind:'round',rim:.3,glass:'#33302c'})
    poly('#7d6a4e',[[2.6,4.7],[6.9,4.7],[6.6,5.4],[4.4,5.7],[2.9,5.2]],.04);poly('#7d6a4e',[[10,4.7],[15.8,4.7],[15.2,5.4],[12.6,5.9],[10.4,5.3]],.04)
    // David bends down with his sling.
    limb(skin,[4.4,5.4],[4.8,6.8],.4);limb(skin,[6.2,5.6],[5.4,6.9],.4);poly('#4f7f5c',[[4.4,6.6],[5.9,6.7],[5.7,7.9],[4.6,7.9]]);poly('#8d3f36',[[4.5,7.8],[6.8,7.1],[6.6,8.6],[5.4,9.2],[4.4,8.9]],.08);limb(skin,[4.8,8.4],[3.9,7.3],.35,.1);poly('#5a3b2a',[[4,8.7],[4.6,8.6],[4.8,9.2],[4.3,9.5]],.1);poly(skin,[[3.95,8.4],[4.4,8.4],[4.5,8.9],[4,8.95]],.12)
    // Goliath leans on his spear.
    limb('#6b4a38',[10.7,5],[8.7,14.6],.16,.1);poly(iron,[[8.45,14.5],[8.9,14.6],[8.5,15.5]],.1);for(const [p,q,r] of [[[11.5,5.2],[11.7,7],[12.1,8.6]],[[14.9,5.3],[14.2,7],[13.4,8.6]]]){limb(skin,q,r,.75);limb('#a0743f',p,q,.6);limb('#a0743f',[p[0]-.25,p[1]],[p[0]+.4,p[1]],.35)}
    poly(blue,[[11.5,8.2],[14.1,8.2],[13.6,10],[13.7,11.8],[11.7,11.8],[11.9,10]],.08);poly('#c09a52',[[11.7,9.7],[13.8,9.7],[13.8,10],[11.7,10]],.1);limb(skin,[11.8,11.6],[10.4,11.2],.5,.09);limb(skin,[10.4,11.2],[9.35,11.9],.4,.09);limb(skin,[13.6,11.5],[14.9,10.8],.5,.09);limb(skin,[14.9,10.8],[13.9,9.9],.4,.12);poly(skin,[[12.3,11.8],[13.1,11.8],[13.1,12.7],[12.3,12.7]],.09);poly(iron,[[12.1,12.4],[13.3,12.4],[13.1,13.3],[12.4,13.3]],.11);poly('#a4463c',[[12.4,13.2],[13.7,12.9],[14.1,13.5],[13.2,14],[12.3,13.8]],.1);limb('#8a6a3a',[11.2,10.2],[14.6,6.6],.16,.12)
    // The little oriel and the battlements.
    const [x,z]=f.at(10.9,.3);loose('#e6e1d5',PLAIN,()=>{k.cone(x,z,.2,.95,16,17,6);k.cone(x,z,.95,.95,17,19,6);loose('#6f8890',SLATE,()=>k.cone(x,z,1.1,.05,19,20.6,6))});loose(WHITE,PLASTER,()=>{for(let i=0;i<5;i++)block(f,.1+i*2.6,1.5+i*2.6,17.2,18.7,.02,-.5)})
  })

  item(['Porta Praetoria','Porta Praetoria'],['North gate of the Roman camp Castra Regina, completed in 179. The great blocks of its east tower stand about 11 metres high. A brewhouse of the bishops hid them from 1649 until 1885.','Nordtor des römischen Lagers Castra Regina, vollendet im Jahr 179. Die Quader des Ostturms stehen noch etwa 11 Meter hoch. Von 1649 bis 1885 waren sie im Brauhaus des Bischofs verborgen.'],()=>{
    const [x,z]=[215.2,-46.6],Y=-2,blocks=['#a89e88','#988e79','#b7ae99','#8d8471'];let s=7;const roll=()=>(s=(s*16807)%2147483647)/2147483647
    k.using({ink:'#a0967f',kind:ASHLAR},()=>k.cone(x,z,3.95,3.75,Y-1.5,5.2,20))
    // Courses of rough blocks, each a little before or behind the next.
    for(let c=0;c<12;c++)for(let i=0;i<11;i++){const b=-2.05+i*.36+(c%2)*.17,y=Y+c*.66;if(roll()<c*.03)continue;const o=3.9+roll()*.22,q=t=>[x+Math.sin(t)*o,z-Math.cos(t)*o],f=F(q(b),q(b+.33)),g=f.n[0]*Math.sin(b)-f.n[1]*Math.cos(b)>0?f:F(f.at(f.long),f.at(0));loose(blocks[Math.floor(roll()*4)],PLAIN,()=>block(g,.02,g.long-.02,y,y+.61,0,-.45))}
    loose('#a0967f',PLAIN,()=>{for(let i=0;i<6;i++){const t=-1.9+i*.72;k.cone(x+Math.sin(t)*3.5,z-Math.cos(t)*3.5,.45,.4,5.1,8.4,7)}k.cone(x,z,3.7,3.78,8.3,8.95,20)});k.using({ink:'#ebe8df',kind:PLASTER},()=>k.cone(x,z,3.62,3.62,5,13.7,20));loose('#8f4c38',TILES,()=>k.cone(x,z,4.3,.05,13.6,21,20));a.tip(x,20.9,z,.6)
    const f=F([211.7,-46.75],[201.8,-48.15]),c=5.1,r=1.75,yb=ground(...f.at(c,1)),spring=yb+2.3,p=(t,q,o)=>spot(f,c+Math.cos(t)*q,o,spring+Math.sin(t)*q)
    loose('#2f2a25',PLAIN,()=>k.polygon([spot(f,c-r,.06,yb-.5),spot(f,c+r,.06,yb-.5),...Array.from({length:9},(_,i)=>p(i*Math.PI/8,r,.06))]))
    for(let i=0;i<9;i++){const t0=i*Math.PI/9+.02,t1=(i+1)*Math.PI/9-.02,h=r+.85+roll()*.35,o=.3+roll()*.15;loose(blocks[i%4],PLAIN,()=>{k.quad(p(t0,r,o),p(t0,h,o),p(t1,h,o),p(t1,r,o));k.quad(p(t0,h,o),p(t0,h,0),p(t1,h,0),p(t1,h,o));k.quad(p(t0,r,o),p(t1,r,o),p(t1,r,0),p(t0,r,0))})}
    for(const [u0,u1,n] of [[c+r,c+r+1,4],[c-r-3.2,c-r,6]])for(let i=0;i<n;i++)for(let u=u0;u<u1-.3;u+=1){if(i>3&&roll()<.35)continue;loose(blocks[Math.floor(roll()*4)],PLAIN,()=>block(f,u,Math.min(u1,u+.97),yb-.2+i*.65,yb+.42+i*.65,.22+roll()*.2))}
  })

  /* ---- Churches ---- */
  const all=data.filter(b=>b.foot[0]).map(b=>{const xs=b.foot[0].map(p=>p[0]),zs=b.foot[0].map(p=>p[1]);return {b,box:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]}}),find=(x,z)=>all.filter(({b,box})=>x>box[0]&&x<box[1]&&z>box[2]&&z<box[3]&&within(b.foot[0],x,z)).map(q=>q.b)
  for(const [x,z,up,w,h,every,kind] of HALLS)for(const b of find(x,z))for(const [what,[r]] of b.faces){
    if(what!==1&&what!==3)continue
    let nx=0,nz=0;r.forEach((p,i)=>{const q=r[(i+1)%r.length];nx+=(p[1]-q[1])*(p[2]+q[2]);nz+=(p[0]-q[0])*(p[1]+q[1])});const l=Math.hypot(nx,nz);if(l<4)continue;nx/=l;nz/=l
    const us=r.map(p=>p[0]*nz-p[2]*nx),u0=Math.min(...us),u1=Math.max(...us),long=u1-u0;if(long<w+1.6)continue
    const at=u=>{const p=r[0],q=p[0]*nz-p[2]*nx;return [p[0]+nz*(u-q),p[2]-nx*(u-q)]},f=F(at(u0),at(u1)),n=Math.max(1,Math.round(long/every)),low=Math.min(...r.map(p=>p[1])),top=u=>{let y=-99;us.forEach((a,i)=>{const j=(i+1)%us.length;if((a-u)*(us[j]-u)<=0&&Math.abs(a-us[j])>1e-4)y=Math.max(y,r[i][1]+(r[j][1]-r[i][1])*(u-a)/(us[j]-a))});return y}
    // Upper walls, above the roof of an aisle, get smaller windows.
    const from=Math.max(b.base+up,low+1.2);for(let i=0;i<n;i++){const u=long*(i+.5)/n,H=Math.min(h,top(u0+u)-from-1.1),W=Math.min(w,H*.62,long*.5);if(H<1.3||find(...f.at(u,.8)).some(o=>o!==b&&o.top>from+1))continue;win(f,u,from,W,H,{kind,n:W>1.5?2:1,ink:'#cfc6b0'})}
  }
  item(['Niedermünster','Niedermünster'],['Convent church above a hall of the 10th century and the graves of dukes of Bavaria.','Stiftskirche über einem Saal des 10. Jahrhunderts und Gräbern bayerischer Herzöge.'],()=>{for(const r of [rect([343.7,22.2],[349,23],[348.3,28.4],[343,27.8]),rect([345.9,4.9],[351.1,5.5],[350.4,10.9],[345.3,10.4])]){const [x,z]=middleOf(r);k.using({ink:'#c9bda2',kind:RUBBLE},()=>k.solid(area(r)<0?r:[...r].reverse(),8,29));for(const f of around(r)){win(f,f.long/2,25.6,1.7,2,twin);win(f,f.long/2,21.6,1.5,1.8,twin);ledge(f,28.7);const tip=[x,37.4,z],p=f.at(-.25,.3),q=f.at(f.long+.25,.3);loose(RED,TILES,()=>k.polygon([[p[0],28.95,p[1]],[q[0],28.95,q[1]],tip]))}a.tip(x,37.3,z,.8)}})
  item(['Scots Church of St James','Schottenkirche St. Jakob'],['Monks from Ireland came about 1070 and founded this monastery about 1090. Its famous north portal, 15 metres wide and 8 metres high, stands behind glass today.','Mönche aus Irland kamen um 1070 und gründeten um 1090 dieses Kloster. Das berühmte Nordportal, 15 Meter breit und 8 Meter hoch, steht heute hinter Glas.'],()=>{
    for(const r of [rect([-525.5,116.4],[-519.3,116],[-519.7,110.1],[-525.7,110.4]),rect([-524.7,129.6],[-518.6,129.1],[-518.9,123],[-525.1,123.3])]){const f=around(r);rows(f,[[26,1,1.8,2.2,twin],[21.6,1,1.8,2.2,twin]]);for(const g of f){ledge(g,29.4);ledge(g,24.9)}a.tip(...(r[0][1]>120?[-521.8,38.8,126.3]:[-522.6,38.8,113]),.9)}
    const f=around(rect([-561.5,103.2],[-546.2,102.6],[-545.8,111],[-561.2,111.6]));loose('#a9a8a2',PLAIN,()=>{for(const g of f)for(const q of [.15,g.long*.33,g.long*.67,g.long-.15])block(g,q-.15,q+.15,.5,10,.12);for(const g of f)block(g,0,g.long,9.1,10,.14)})
  })
  item(['St Emmeram, bell tower','St. Emmeram, Glockenturm'],['The abbey goes back to about 780. Its tower stands apart from the church, as in Italy. The abbey later became the palace of the princes of Thurn and Taxis, with more than 500 rooms.','Das Kloster geht auf die Zeit um 780 zurück. Sein Turm steht wie in Italien frei neben der Kirche. Die Abtei wurde später Schloss der Fürsten von Thurn und Taxis und hat über 500 Räume.'],()=>{
    const f=around(rect([-181.4,434.5],[-173,435.9],[-171.6,427.6],[-180,426.2]));for(const g of f){for(const y of [13,20,27,34,41.4])ledge(g,y,0,g.long,{h:.4,out:.3});for(const y of [15,22,29])for(const s of [-1,1])loose('#a89d84',PLAIN,()=>m.figure(...spot(g,g.long/2+s*2.7,.35,y),2,{ink:'#a89d84',turn:Math.atan2(g.n[0],-g.n[1])*57.3,n:5}));clock(g,g.long/2,39.4,1.35)}rows(f,[[35,1,2,2.4,twin],[28.6,1,1.5,3,{kind:'round',n:2}],[21.4,1,1.5,3,{kind:'round',n:2}]]);a.tip(-176.5,56,431.1,1.2)
  })
  item(['Obermünster tower','Turm von Obermünster'],['The bell tower is what remains of the convent church. Bombs destroyed it in the Second World War.','Der Glockenturm blieb von der Stiftskirche, die Bomben im Zweiten Weltkrieg zerstörten.'],()=>{const f=around(rect([10.6,405.9],[19.4,407.3],[20.6,398.7],[11.9,397.4]));rows(f,[[29.6,1,2.4,2.6,{kind:'round',n:3}],[24.4,1,2.2,2.4,twin],[19.4,1,1.8,2.2,twin]]);for(const g of f)for(const y of [18.4,23.4,28.4,33.4])ledge(g,y)})
  item(['New Parish Church','Neupfarrkirche'],['Begun in 1519 as a pilgrimage chapel on the ground of the Jewish quarter, which the town had just destroyed. In 1542 it became its first Protestant church.','1519 als Wallfahrtskapelle auf dem Boden des jüdischen Viertels begonnen, das die Stadt gerade zerstört hatte. 1542 wurde sie ihre erste evangelische Kirche.'],()=>{for(const r of [rect([34.7,139.9],[40.9,140.7],[40,147.6],[33.8,146.8]),rect([32.8,155.3],[39,156.1],[38.2,161.7],[32.1,161])]){const f=around(r);rows(f,[[29.4,1,1.6,3.4,{kind:'round',n:2}],[21.6,1,1.4,3,{kind:'round',n:2}]]);for(const g of f)for(const y of [20.4,28,34.4])ledge(g,y);a.tip(...(r[0][1]<150?[37.4,48,143.7]:[35.5,48,158.5]),1)}})
  item(['Trinity Church','Dreieinigkeitskirche'],['Built from 1627 to 1631, in the middle of the Thirty Years’ War, for the Protestants of the imperial city. Envoys of the Diet lie in its churchyard.','Von 1627 bis 1631, mitten im Dreißigjährigen Krieg, für die evangelische Reichsstadt gebaut. Auf dem Kirchhof liegen Gesandte des Reichstags.'],()=>{const f=around(rect([-278.4,132.1],[-271.9,133.1],[-272.8,139.8],[-279.3,138.9]));rows(f,[[26.4,1,1.7,3.6,{kind:'round',n:2}]]);for(const g of f){ledge(g,31.7,0,g.long,{h:.5,out:.4});ledge(g,24.4);clock(g,g.long/2,22,1.3)}a.tip(-275.7,49.1,135.9,1.1)})
  item(['Old Chapel','Alte Kapelle'],['An old collegiate church with a tower of its own and a bright Rococo hall behind plain walls.','Eine alte Stiftskirche mit eigenem Turm und einem hellen Rokokoraum hinter schlichten Mauern.'],()=>{const f=around(rect([269.9,152.4],[277.3,153.2],[276.5,160.8],[268.8,160.2]));rows(f,[[28,1,1.8,2.4,twin],[22.6,1,1.6,2.2,twin]]);for(const g of f){ledge(g,31.6);ledge(g,21)}a.tip(273.2,42.5,156.7,1)})
}
