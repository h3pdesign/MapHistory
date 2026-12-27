import {caps} from './caps.js'
import {face,mason,side} from './facade.js'
import {arc,ASHLAR,GLASS,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {ruins} from './ruin.js'
import {surveyed} from './survey.js'

// Karlštejn in metres around 14.18817 E, 49.93945 N; level 0 is 300 m above the sea, the lower court lies at 2.2.
// Roofs and walls follow the Czech surface model of half a metre; windows were measured in five air photographs, whose cameras were
// solved from those roofs.
const CREAM='#e3d9b8',BEIGE='#cdbfa1',STONE='#cfc5b2',TRIM='#8d8577',QUOIN='#9d8a6b',BLUE='#5a636c',OAK='#3f322a',RED='#7b4636',CAP='#9a6f55',COPPER='#7fa394'
// The Great Tower, the Marian Tower, their eaves, and the palace, against the clock.
const G=[[-6.8,-46.8],[-3.8,-21.1],[13.2,-24],[10.2,-48.8]],GE=[[-7.9,-47.9],[-4.9,-20],[14.3,-22.9],[11.3,-50]]
const M=[[-1.5,2],[3.1,24.2],[19.8,20.4],[15.2,-1.3]],ME=[[-2.6,.9],[2.2,25.3],[20.9,21.4],[16.2,-2.4]]
const P0=[-6.5,41.1],P1=[-2.6,51],P2=[8.4,46.8],P3=[36,36],P4=[32.1,26.2],P5=[4.5,36.9],ROUND=[38.3,28.8]
const B=[[-52.8,63.8],[-51,72.4],[-32.3,73],[-10.5,63],[-12.7,57.6],[-33.5,62.8]]
const COURT=[[-27,39],[-42,49.5],[-53,55],[-53,63],[-34,62],[-13,57],[-11,54]],WARD=[[-10,-52],[-12.5,-14],[20.6,-20.5],[12.6,-55]]
// Everything inside the walls: no trees of the survey, no houses of the map.
const ZONE=[[-57,-74],[-31,-70],[-10,-64],[10,-71],[28,-44],[34,-3],[52,22],[50,34],[4,56],[-10,65],[-32,76],[-62,76],[-90,83],[-103,72],[-100,58],[-88,62],[-66,60],[-28,34],[-27,8],[-33,-20],[-43,-40]]
const story=(name,text)=>({item:{name,text}})

function land(x,z,natural){return within(COURT,x,z)?2.2:within(WARD,x,z)?Math.max(natural,22.6):natural}

function more(k,ground,p,data){
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[r]])=>kind<10||!within(ZONE,r[0][0],r[0][1]))
  const m=mason(k,{stone:BEIGE,trim:TRIM,roof:BLUE,metal:COPPER}),{rows,block,loose}=m,{cap}=caps(k,m),{crag}=ruins(k,ground),{roll}=k
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),wall=(ring,y0,y1,openings=[],o)=>k.solid(ring,y0,y1,{openings,...o}),on=(q,y)=>[q[0],q[1],y]
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),step=(f,u,y,o)=>{const [x,z]=f.at(u,o);return [x,y,z]},facesOf=r=>r.map((q,i)=>face(q,r[(i+1)%r.length]))
  const frame=[TRIM,.16],hole=(w,h,o)=>({n:1,w,h,kind:'rect',over:false,back:'dark',deep:.55,sill:false,frame,...o}),glass=(w,h,o)=>hole(w,h,{back:'pane',deep:.4,bars:[2,3,TRIM],...o}),gate=(w,h)=>hole(w,h,{kind:'round',deep:1.4,frame:[QUOIN,.25]})
  /** A thin iron point with a knob of copper. */
  const point=(x,y,z,h=1.6)=>loose(COPPER,PLAIN,()=>{k.cone(x,z,.16,.05,y-.2,y+h*.4,6);k.cone(x,z,.05,.15,y+h*.4,y+h*.52,6);k.cone(x,z,.15,.02,y+h*.52,y+h,6)})
  /** Walls that climb: path of [x, z, top], the outside on the right hand. Merlons with a tile each, or a coping of tiles. */
  function climb(path,{thick=1.1,merlons=true,ink=STONE,kind=RUBBLE,deep=2,foot}={}){
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1],f=face([a[0],a[1]],[b[0],b[1]]),l=f.long,top=u=>a[2]+(b[2]-a[2])*u/l-(merlons?1:.12),low=u=>foot??Math.min(ground(...f.at(u,thick)),ground(...f.at(u,-thick)))-deep
      const n=Math.max(1,Math.round(l/8)),t=thick/2
      k.using({ink,kind},()=>{for(let j=0;j<n;j++){const u=j*l/n-(j?0:.3),v=(j+1)*l/n+(j===n-1?.3:0),A=o=>[step(f,u,low(u),o),step(f,v,low(v),o),step(f,v,top(v),o),step(f,u,top(u),o)],O=A(t),I=A(-t);k.quad(...O);k.quad(I[1],I[0],I[3],I[2]);k.quad(O[3],O[2],I[2],I[3]);if(!j)k.quad(I[0],O[0],O[3],I[3]);if(j===n-1)k.quad(O[1],I[1],I[2],O[2])}})
      if(!merlons){loose(CAP,SLATE,()=>{for(const s of [1,-1]){const q=(u,o,y)=>step(f,u,top(u)+y,o*s),c=[q(0,t+.18,0),q(l,t+.18,0),q(l,0,.4),q(0,0,.4)];k.quad(...s>0?c:[...c].reverse(),s>0?[[0,0],[l,0],[l,.9],[0,.9]]:[[0,.9],[l,.9],[l,0],[0,0]])}});continue}
      const c=Math.max(1,Math.round(l/2.05)),e=l/c
      for(let j=0;j<c;j++){const u=(j+.5)*e,y=top(u)-.25;k.using({ink,kind,loose:true},()=>block(f,u-.62,u+.62,y,y+1.15,t,t-.5));loose(CAP,SLATE,()=>block(f,u-.7,u+.7,y+1.15,y+1.27,t+.08,t-.58))}
      k.using({ink,kind,loose:true},()=>{for(let j=0;j<c;j++){const u=j*e,y=Math.min(top(u),top(u+e));block(f,u,u+e,y-.3,y+.35,t,t-.45)}})
    }
  }
  /** Rough stones at the corners. */
  const corners=(ring,y0,y1)=>{for(const f of facesOf(ring))for(const u of [0,f.long])m.quoins(f,u,y0,y1,{ink:QUOIN,w:.95,h:.55,out:.05})}
  const strings=(ring,ys)=>{for(const f of facesOf(ring))for(const y of ys)loose('#6d675c',PLAIN,()=>block(f,-.1,f.long+.1,y,y+.24,.13))}
  /** Small hoods of copper on a slope between the points a, b below and c, d above: at [along, up]. */
  const hoods=([a,b,c,d],list)=>loose(COPPER,PLAIN,()=>{
    const q=(s,t)=>mix(mix(a,b,s),mix(d,c,s),t),w=Math.hypot(b[0]-a[0],b[1]-a[1]),h=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])
    for(const [s,t] of list){const [l,r,o]=[q(s-.35/w,t),q(s+.35/w,t),q(s,t+1.1/h)],e=[(b[1]-a[1])/w,-(b[0]-a[0])/w],T=[(l[0]+r[0])/2-e[0]*.12,l[2]+1,(l[1]+r[1])/2-e[1]*.12],V=v=>[v[0],v[2],v[1]];k.tri(V(l),V(r),T,[[0,0],[.7,0],[.35,1]]);k.tri(V(r),V(o),T,[[0,0],[1,0],[.5,1]]);k.tri(V(o),V(l),T,[[0,0],[1,0],[.5,1]])}
  })
  /**
   * The steep roofs of the two great towers over a storey of boards: eaves, ridge ends r0 and r1 [x, z], heights of the wall top,
   * the eaves, the break and the ridge; inn: how far the break lies inside; horn: height of the small spires on the hips.
   */
  function helm(wallRing,eaves,r0,r1,[low,y,yb,top],inn,horn){
    const mid=mix(r0,r1,.5),fs=facesOf(eaves),ring=eaves.map((q,i)=>{const f=fs[i],g=fs[(i+3)%4],a=f.at(inn,-inn),b=g.at(g.long-inn,-inn);return mix(a,b,.5)}),V=(q,h)=>[q[0],h,q[1]]
    const slope=(a,b,c,d,ya,yc)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=Math.hypot(c[0]-b[0],c[1]-b[1],yc-ya);d?k.quad(V(a,ya),V(b,ya),V(c,yc),V(d,yc),[[0,0],[l,0],[l*.75,u],[l*.25,u]]):k.tri(V(a,ya),V(b,ya),V(c,yc),[[0,0],[l,0],[l/2,u]])}
    const low_=eaves.map(q=>mix(q,mid,-.012)),b=ring,tops=[]
    k.using({ink:BLUE,kind:SLATE},()=>{
      for(let i=0;i<4;i++)slope(low_[i],low_[(i+1)%4],b[(i+1)%4],b[i],y-.1,yb)
      slope(b[0],b[1],r1,r0,yb,top);slope(b[1],b[2],r1,null,yb,top);slope(b[2],b[3],r0,r1,yb,top);slope(b[3],b[0],r0,null,yb,top)
      eaves.forEach((q,i)=>{const [x,z]=mix(q,ring[i],.62),h=y+(yb-y)*.45;k.cone(x,z,horn*.36,horn*.12,h,h+horn*.38,8);k.cone(x,z,horn*.12,0,h+horn*.38,h+horn,8);tops.push([x,h+horn-.1,z])})
      k.lid(low_,y-.12,[],true)
    })
    for(const T of tops)point(T[0],T[1],T[2],1.1)
    for(const r of [r0,r1])point(r[0],top,r[1],2.1);loose(COPPER,PLAIN,()=>k.beam(V(r0,top),V(r1,top),.18,.12))
    // The storey of boards on joists.
    const box=eaves.map(q=>mix(q,mid,.03));k.using({ink:OAK,kind:WOOD},()=>wall(box,low,y,[]))
    loose('#54443a',WOOD,()=>{facesOf(box).forEach(f=>{block(f,0,f.long,low-.05,low+.2,.07);block(f,0,f.long,y-.75,y-.6,.05);const n=Math.round(f.long/.95);for(let i=0;i<=n;i++){const u=Math.min(f.long-.1,i*f.long/n);block(f,u,u+.09,low,y-.1,.05)}});facesOf(wallRing).forEach(f=>{const n=Math.round(f.long/.9);for(let i=0;i<=n;i++){const u=Math.min(f.long-.2,i*f.long/n);block(f,u,u+.2,low-.42,low,.8);block(f,u,u+.2,low-.8,low-.42,.4)}})})
    return {a:[on(b[0],yb),on(b[1],yb),on(r1,top),on(r0,top)],c:[on(b[2],yb),on(b[3],yb),on(r0,top),on(r1,top)]}
  }
  /** A chimney of ashlar with a cornice. */
  const flue=(x,z,y0,y1,w=1.1,turn=10)=>{const g={x,z,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)};paint('#b09f84',ASHLAR,()=>wall(rect(g,w*1.25,w),y0,y1));loose('#a08f75',PLAIN,()=>{wall(rect(g,w*1.5,w*1.25),y1-.75,y1-.55);wall(rect(g,w*1.5,w*1.25),y1-.05,y1+.15)})}
  /** A square body with a pointed roof of slate. */
  function tower(ring,y0,y1,tip,openings=[],{ink=BEIGE,kind=PLASTER,over=.35,flare=1}={}){
    const c=ring.reduce((s,q)=>[s[0]+q[0]/ring.length,s[1]+q[1]/ring.length],[0,0]);paint(ink,kind,()=>wall(ring,y0,y1,openings))
    const r=ring.map(q=>on(mix(q,c,.24),y1+(tip-y1)*.24*(flare?.92:1))),o=ring.map(q=>on(q,y1));cap([...o.map((q,i)=>[q,o[(i+1)%o.length],r[(i+1)%o.length],r[i]]),...r.map((q,i)=>[q,r[(i+1)%r.length],on(c,tip)])],y1-.05,{ink:BLUE,over});point(c[0],tip,c[1],1.3)
  }
  const turret=(x,z,w,y0,y1,tip,turn=6)=>tower(rect({x,z,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)},w,w),y0,y1,tip,[],{ink:STONE,over:.25})

  /* ---- The Great Tower ---- */
  k.using(story(['Great Tower','Großer Turm'],['The highest tower holds the Chapel of the Holy Cross, where the treasure and relics of the Empire were kept. Its tall pointed windows are on the east and west sides. The storey of boards and the steep roof belong to the restoration of 1887 to 1899.','Der höchste Turm birgt die Heiligkreuzkapelle, in der Schatz und Reliquien des Reiches lagen. Ihre hohen Spitzbogenfenster liegen im Osten und Westen. Das Brettergeschoss und das steile Dach gehören zur Restaurierung von 1887 bis 1899.']),()=>{
    const [w,s,e]=facesOf(G),chapel=glass(1.7,6,{kind:'pointed',bars:[2,6,TRIM],deep:.7}),square=hole(1.05,1.45),tall=glass(.95,3.4,{bars:[1,3,TRIM]}),big=glass(1.9,3.6,{bars:[2,4,TRIM]}),small=hole(.75,1.15)
    paint(CREAM,PLASTER,()=>wall(G,17,58.4,[
      ...rows(w,[[55.6,[6.5,12.6,18.5],square],[49.4,[6.7,9.6],hole(.8,1.5)],[49.5,[16.5,20.8],tall],[45.9,[14.8],small],[43.6,[18.5],small],[39.4,[9.3],chapel],[31.4,[8.9,17.4],big],[27.7,[8.7,17.1],small]]),
      ...rows(s,[[55.6,[6.7,10.9],square],[49.6,[6.2,10.1],tall]]),
      ...rows(e,[[55.2,[6.2,11.9,17.8],square],[49.2,[5.7,9.2,15.7],tall],[39.4,[6.1,14.1],chapel],[31.4,[5.4,13.9],big],[31.4,[18.8],hole(.9,2.1)],[27.6,[5,13.4],small]])]))
    strings(G,[48.75,39,30.9]);corners(G,22,58)
    const {a,c}=helm(G,GE,[2.1,-41.9],[3.6,-28.4],[58.4,62.7,65.6,78.2],3.1,4.3)
    for(const q of [a,c])hoods(q,[[.22,.1],[.41,.1],[.6,.1],[.79,.1],[.3,.62],[.5,.62],[.7,.62]])
    // The box in the middle of the west side, once for hauling up loads, and the little oriel in the east.
    const g=face(GE[0],GE[1]),o=g.at(12.9,.5);k.using({ink:'#33291f',kind:WOOD},()=>wall([g.at(11.8,1),g.at(14,1),g.at(14,-.6),g.at(11.8,-.6)],57.4,64));cap([[on(g.at(11.8,1),64),on(g.at(14,1),64),on(o,67)],[on(g.at(14,1),64),on(g.at(14,-2),64.6),on(g.at(12.9,-2.4),66.6),on(o,67)],[on(g.at(11.8,-2),64.6),on(g.at(11.8,1),64),on(o,67),on(g.at(12.9,-2.4),66.6)]],63.9,{ink:BLUE,over:.2});point(o[0],67,o[1],1)
    k.using({ink:'#33291f',kind:WOOD},()=>block(e,20.6,22.7,48.9,52.6,.9));loose(BLUE,SLATE,()=>block(e,20.4,22.9,52.6,53.9,1.1,-.1,1.1))
    flue(-4.6,-43.4,63.5,72.8,1.1,-6);flue(9,-25.1,63.5,72.8,1.1,-6)
    // The stair at the south side.
    const q=s.part(5.3,11.3,2.4),r=s.part(1,5.3,1.2)
    paint(CREAM,PLASTER,()=>{wall([q.at(0),q.at(q.long),q.at(q.long,-3),q.at(0,-3)],17,42.6,rows(q,[[38.7,[2.4],small],[34,[4],small],[29.6,[2.6],small],[41,[.9,2.2,3.6,5],hole(.5,.9,{frame:undefined})]]));wall([r.at(0),r.at(r.long),r.at(r.long,-2),r.at(0,-2)],17,39.4,[])})
    for(const u of [0,q.long])m.quoins(q,u,22,42,{ink:QUOIN,w:.8,h:.5,out:.05})
    const t=on(q.at(3,-2),48.7);cap([[on(q.at(0),42.6),on(q.at(6),42.6),t],[on(q.at(6),42.6),on(q.at(6,-2.4),42.6),t],[on(q.at(0,-2.4),42.6),on(q.at(0),42.6),t],[on(q.at(6,-2.4),42.6),on(q.at(0,-2.4),42.6),t]],42.5,{ink:BLUE,over:.35})
    cap([[on(r.at(-.2),39.4),on(r.at(4.3),39.4),on(r.at(4.3,-1.3),43),on(r.at(-.2,-1.3),43)]],39.3,{ink:BLUE,over:.3})
  })

  /* ---- The Marian Tower and the bridge between the towers ---- */
  k.using(story(['Marian Tower','Marienturm'],['The second tower stands lower on the ridge. It holds the Church of the Virgin Mary with wall paintings of the time of Charles IV and the small chapel of Saint Catherine. A covered bridge of wood leads to the Great Tower.','Der zweite Turm steht tiefer auf dem Grat. In ihm liegen die Marienkirche mit Wandbildern aus der Zeit Karls IV. und die kleine Katharinenkapelle. Eine gedeckte Holzbrücke führt zum Großen Turm.']),()=>{
    const [w,s,e]=facesOf(M),big=glass(1.75,3.3,{bars:[2,4,TRIM]}),pair=glass(.9,2,{kind:'round',bars:[1,2,TRIM]})
    paint(BEIGE,PLASTER,()=>wall(M,8,30,[...rows(w,[[26.4,[5.1,15.6],big],[20.1,[5,15.6],big],[20.6,[11],hole(.5,1.1)],[14.8,[3.8],hole(1.3,2.9,{kind:'pointed',back:'door'})],[14.8,[17.5],hole(.5,.8)]]),...rows(s,[[26.9,[4.5,6.5],pair]]),...rows(e,[[25.7,[7.9,16.8],big],[19.7,[7.9,16.8],big]])]))
    strings(M,[24.65]);corners(M,13,30)
    const {a,c}=helm(M,ME,[7.8,5.7],[10.3,16.8],[30,34.4,37,48.5],2.7,3.6);for(const q of [a,c])hoods(q,[[.25,.1],[.42,.1],[.59,.1],[.76,.1],[.36,.7],[.5,.7],[.64,.7]])
    flue(6.3,2,36,43.6,1,-11);flue(11.6,20.2,36,43.6,1,-11)
    // The small spire on the ridge.
    const [x,z]=[9,11.3];k.using({ink:'#4b5259',kind:SLATE},()=>{k.cone(x,z,1.1,.85,48,49.3,8);k.cone(x,z,.62,.62,49.3,50.9,8);k.cone(x,z,1,.42,50.9,52.2,8);k.cone(x,z,.42,.03,52.2,59.2,8)});point(x,59,z,1.6)
    // Steps to the door in the west.
    paint(STONE,RUBBLE,()=>{wall([w.at(2.9,.1),w.at(4.7,.1),w.at(4.7,1.6),w.at(2.9,1.6)].reverse(),10,14.8);k.stairs([...w.at(9.5,1.0),12.6],[...w.at(4.7,1.0),14.8],1.5)})
    // The bridge.
    const br=face([3.9,-18.6],[5.3,-.6]),l=br.long,ring=[br.at(0,1.5),br.at(l,1.5),br.at(l,-1.5),br.at(0,-1.5)];k.using({ink:OAK,kind:WOOD},()=>wall(ring,24.6,27.8,[],{under:true}))
    loose('#54443a',WOOD,()=>{for(const o of [1.52,-1.6])for(let i=0;i<=15;i++)block(br,Math.min(l-.1,i*l/15),Math.min(l-.1,i*l/15)+.1,24.6,27.8,o+.06,o);for(const o of [1.2,-1.2])for(const [u,v] of [[4,8],[l-.3,l-5]])k.beam(step(br,u,20.6,o),step(br,v,24.6,o),.3)})
    cap([[on(br.at(0,1.5),27.8),on(br.at(l,1.5),27.8),on(br.at(l),29.7),on(br.at(0),29.7)],[on(br.at(l,-1.5),27.8),on(br.at(0,-1.5),27.8),on(br.at(0),29.7),on(br.at(l),29.7)]],27.75,{ink:BLUE,over:.3})
  })

  /* ---- The palace ---- */
  k.using(story(['Imperial Palace','Kaiserpalast'],['The palace of Charles IV with the rooms of the emperor and his court. He already stayed here in 1355. The boarded storey under the roof is part of the restoration.','Der Palast Karls IV. mit den Räumen des Kaisers und seines Hofes. Schon 1355 hielt er sich hier auf. Das Brettergeschoss unter dem Dach gehört zur Restaurierung.']),()=>{
    const s0=face(P1,P2),s1=face(P2,P3),w=face(P0,P1),n=face(P4,P5),win=glass(.95,1.9),V=q=>[q[0],q[2],q[1]]
    paint(BEIGE,PLASTER,()=>{
      wall([P0,P1,P2,P5],-4,20,[...rows(s0,[[16,[2.4,9],win],[10.1,[3,6.8],glass(2.5,3.4,{kind:'round',bars:[4,4,'#7d5a3c']})]]),...rows(w,[[16,[2.6,5.5],glass(1.15,2.1)],[10.4,[1.7,6],glass(1.4,2.5,{kind:'round'})]])])
      wall([P5,P2,P3,P4],-4,19.4,[...rows(s1,[[16.2,[5.4,12.3,18.7,21.1,25.1,28.6],win],[10.2,[5,10.6,16.2,21.7,27],win],[6.8,[13,24.4],hole(.35,.8)]]),...rows(n,[[14,[4,9,22,26],win],[8.5,[5,23],win]])])
    })
    for(const f of [s0,s1])loose('#6d675c',PLAIN,()=>block(f,0,f.long,15.55,15.78,.13))
    paint(STONE,RUBBLE,()=>{block(s0,0,s0.long,-4,5.6,.12);block(s1,0,s1.long,-4,4.2,.12)});m.quoins(s1,0,0,19,{ink:QUOIN,w:.8,h:.5})
    loose(STONE,PLAIN,()=>{block(s0,1.1,8.6,9.6,9.95,.9);for(let i=0;i<=6;i++)block(s0,1.2+i*1.15,1.5+i*1.15,8.9,9.6,.55);m.balustrade?.(s0.part(1.1,8.6,.75),0,7.5,9.95,.95,{ink:STONE})})
    // The western part: a gable that is cut off at its top.
    const q=(f,u,y,o=0)=>on(f.at(u,o),y),r0=on([-3.4,43.9],29.7),r1=on([6.5,41.9],29.7),l=w.long
    cap([[q(s0,-.05,20),on(P2,20),r1,r0,q(w,l*.5+2.2,25)],[on(P5,20),on(P0,20),q(w,l*.5-2.2,25),r0,r1],[q(w,l*.5-2.2,25),q(w,l*.5+2.2,25),r0]],19.95,{ink:BLUE,over:.4,skirt:{ink:BEIGE,kind:PLASTER}})
    loose('#363e45',GLASS,()=>{for(const u of [l/2-1.4,l/2+1.4])block(w,u-.35,u+.35,21.6,22.7,.03)});loose(TRIM,PLAIN,()=>{for(const u of [l/2-1.4,l/2+1.4]){block(w,u-.5,u+.5,21.4,21.6,.12);block(w,u-.5,u+.5,22.7,22.85,.1)}})
    // The main part with its boarded storey towards the valley.
    const h=face(s1.at(.2,1.15),s1.at(s1.long-1,1.15));k.using({ink:OAK,kind:WOOD},()=>wall([h.at(0),h.at(h.long),h.at(h.long,-2),h.at(0,-2)],19.3,22.9))
    loose('#54443a',WOOD,()=>{const c=Math.round(h.long/1.1);for(let i=0;i<=c;i++){const u=Math.min(h.long-.1,i*h.long/c);block(h,u,u+.1,19.3,22.8,.05)}for(let i=0;i<=c;i++){const u=.2+Math.min(s1.long-1.6,i*s1.long/c);block(s1,u,u+.2,18.9,19.3,.9);block(s1,u,u+.2,18.5,18.9,.45)}block(h,0,h.long,19.2,19.45,.08);block(h,0,h.long,20.9,21.05,.06)})
    paint(BEIGE,PLASTER,()=>wall([P5,P2,P3,P4],19.3,22.8))
    const e0=on(h.at(0),22.9),e1=on(h.at(h.long),22.9),R0=on([6.6,41.2],32.6),R1=on([31,31.6],32.8);cap([[e0,e1,R1,R0],[on(P4,22.9),on(P5,22.9),R0,R1],[e1,on(P4,22.9),R1]],22.8,{ink:BLUE,over:.4,skirt:{ink:BEIGE,kind:PLASTER}});for(const r of [r0,R0,R1])point(r[0],r[2],r[1],1.6)
    // The wall between both roofs.
    loose('#d8cfb9',PLASTER,()=>{for(const [a,b] of [[e0,R0],[R0,on(P5,22.9)]])k.beam([a[0]-.2,a[2]+.1,a[1]+.1],[b[0]-.2,b[2]+.25,b[1]+.1],.55,.6)})
    // Bays with pointed caps over the boards.
    const cap_=(f,u,y0,y1,tip,r=1)=>{const [x,z]=f.at(u,.35);k.using({ink:OAK,kind:WOOD},()=>k.cone(x,z,r*.86,r*.86,y0,y1,8));k.using({ink:BLUE,kind:SLATE},()=>{k.cone(x,z,r*1.25,r*.72,y1,y1+1,10);k.cone(x,z,r*.72,0,y1+1,tip,10)});point(x,tip-.1,z,1.2)}
    for(const u of [2.5,9.6,16.4,23.4])cap_(h,u,19.2,23.2,27.6);cap_(s0,6.2,17.9,20.6,25.4)
    hoods([on(mix(e0,e1,0),22.9),e1,R1,R0],[[.12,.62],[.36,.62],[.6,.62],[.82,.62],[.24,.3],[.72,.3]])
    for(const [x,z] of [[10.5,37],[17,34.2],[24,31.3],[.8,40.6]])flue(x,z,22,31.2,.95,68)
    // Tower between palace and Marian Tower.
    const T=[[12,25.6],[14.4,33.4],[19.6,31.4],[17.2,23.7]],t=facesOf(T);paint(BEIGE,PLASTER,()=>wall(T,3,22.6,rows(t[0],[[17.6,[2.6],hole(.7,1)],[10.5,[4],hole(1.3,2.6,{kind:'round',back:'door'})]])));const a=on([14.9,25.8],27.4),b=on([16.8,31.8],27.4);cap([[on(T[0],22.6),on(T[1],22.6),b,a],[on(T[1],22.6),on(T[2],22.6),b],[on(T[2],22.6),on(T[3],22.6),a,b],[on(T[3],22.6),on(T[0],22.6),a]],22.5,{ink:BLUE,over:.35})
  })
  k.using(story(['East wing','Ostflügel'],['A narrow wing with bare stone runs north from the round tower. Walled-up windows show that it was once larger.','Ein schmaler Flügel mit blankem Stein führt vom runden Turm nach Norden. Zugemauerte Fenster zeigen, dass er einst größer war.']),()=>{
    const E=[[24.6,12.1],[29.6,26.8],[36,24],[31.2,9.8]],[w,,e,n]=facesOf(E),win=glass(1,2.35)
    paint(BEIGE,PLASTER,()=>wall(E,-2,18.4,[...rows(e,[[15.1,[5.1,9.9],win],[10.7,[4.8,9.7],win]]),...rows(n,[[12,[2,4.6],win]]),...rows(w,[[14,[4,10],win]])]))
    paint(STONE,RUBBLE,()=>{block(e,0,e.long,-2,9.8,.1);block(n,0,n.long,-2,9.8,.1)});loose('#a79a80',RUBBLE,()=>{for(const [u,y,h] of [[.9,13.4,3],[2.4,9.6,1.8],[2.6,13.4,3]])block(e,u-.5,u+.5,y,y+h,.12)})
    const a=on([28.4,14.3],26.6),b=on([33,26.5],26.6);cap([[on(E[0],18.4),on(E[1],18.4),b,a],[on(E[1],18.4),on(E[2],18.4),b],[on(E[2],18.4),on(E[3],18.4),a,b],[on(E[3],18.4),on(E[0],18.4),a]],18.3,{ink:BLUE,over:.4});flue(30.8,15.4,19,27,.9,-18);flue(31.8,21,19,27.4,.9,-18);point(a[0],a[2],a[1],1.4)
    const [x,z]=ROUND,o=(b,y,w_,h)=>[side(x,z,4.45,b,1).at(.5),y,'rect',w_,h,.6,'dark']
    paint(BEIGE,PLASTER,()=>k.solid(arc(x,z,4.45,0,360,32),-4,22.6,{openings:[o(95,20.2,.35,1.1),o(92,15.8,.3,1.4),o(96,10,.3,1.5),o(180,16,.3,1.3),o(182,9.6,.3,1.4),o(140,18.4,.35,1)]}));loose('#6d675c',PLAIN,()=>k.cone(x,z,4.58,4.58,13,13.25,32));paint(STONE,RUBBLE,()=>k.cone(x,z,4.6,4.52,-4,3.4,32))
    k.using({ink:BEIGE,kind:PLASTER},()=>{k.cone(x,z,4.45,4.95,22.4,23.2,32);k.cone(x,z,4.95,4.95,23.2,24.7,32)});loose('#2c2824',PLAIN,()=>{for(let i=0;i<16;i++){const f=side(x,z,4.95,i*22.5,1);block(f,.15,.85,23.5,24.5,.05)}})
    k.using({ink:BLUE,kind:SLATE},()=>{k.cone(x,z,5.5,4.1,24.6,26.6,32);k.cone(x,z,4.1,0,26.6,38,32)});point(x,37.8,z,2)
  })

  /* ---- House of the burgrave and the lower court ---- */
  k.using(story(['House of the burgrave','Burggrafenhaus'],['The burgrave commanded the castle for the king, until Ferdinand II ended the office in 1625. The house closes the lower court to the south. Part of it was taken down and built anew from 1894 after the design of Josef Mocker.','Der Burggraf befehligte die Burg für den König, bis Ferdinand II. das Amt 1625 aufhob. Das Haus schließt den unteren Hof nach Süden ab. Ein Teil wurde ab 1894 abgetragen und nach dem Entwurf von Josef Mocker neu gebaut.']),()=>{
    const [w,s,t,e,n,o]=facesOf(B),win=glass(1.05,2.05,{bars:[2,3,TRIM]}),PL='#d8ccb0'
    paint(PL,PLASTER,()=>wall(B,-14,5.6,[...rows(w,[[1.4,[4.6],win],[-3,[4.4],win]]),...rows(s,[[1.8,[3.8,8.3,13.7,17.3],win],[-2,[3.8,8.3,13.7,17.3],win]]),...rows(t,[[1.1,[4,9.8,15.6,20],glass(1.35,2.3,{bars:[2,3,TRIM]})]]),...rows(n,[[2.2,[3.5,16],hole(1.2,2.2,{kind:'round',back:'door'})],[2.9,[6.5,9.5,12.5,19],glass(1,1.4)]]),...rows(o,[[2.2,[4,14.5],hole(1.2,2.2,{kind:'round',back:'door'})],[2.9,[7,10,17],glass(1,1.4)]])]))
    paint(STONE,RUBBLE,()=>{block(s,0,s.long,-14,-2.7,.25,-.1,1.1);block(t,0,t.long,-14,-3.6,.2,-.1,.9);block(w,3,w.long,-14,-5.5,.2,-.1,.6)});m.buttress(s,.7,1.7,-15,-3,{out:1.5,low:2.4,cap:1});m.buttress(t,.4,1.8,-14,-4,{out:1.3,low:2.2,cap:1})
    // Timber framing under the eaves.
    paint('#c9b59a',PLASTER,()=>wall(B,5.6,8.7));for(const f of [w,s,t,e,n,o]){const c=Math.max(2,Math.round(f.long/1.35)),d=f.long/c;loose(RED,WOOD,()=>{for(const [y,g] of [[5.5,.12],[7,.07],[8.15,.1]])block(f,-.1,f.long+.1,y,y+.22,g);for(let i=0;i<=c;i++){const u=Math.min(f.long-.18,Math.max(0,i*d-.09));block(f,u,u+.18,5.6,8.3,.08);if(i<c){k.beam(step(f,u+.18,5.7,.04),step(f,u+d,7,.04),.14,.09);k.beam(step(f,u+d,5.7,.04),step(f,u+.18,7,.04),.14,.09)}}});loose('#3a4046',GLASS,()=>{for(let i=0;i<c;i+=2)block(f,i*d+.3,(i+1)*d-.3,7.3,8.3,.04)})}
    const r=on([-47.6,68],15.9),q=on([-32.7,67.9],15.9),v=on([-20,62.6],15.6),a=on(t.at(13.4),8.7),b=on(mix(B[4],B[5],.4),8.7),c=B.map(z=>on(z,8.7))
    cap([[c[0],c[1],r],[c[1],c[2],q,r],[c[2],a,v,q],[c[5],c[0],r,q],[b,c[5],q,v],[a,b,v]],8.6,{ink:'#666e75',over:.55});for(const g of [r,q])point(g[0],g[2],g[1],1.2)
    const x0=on(t.at(13.2),9.6),x1=on(B[3],9.6),x2=on(B[4],9.6),x3=on(mix(B[4],B[5],.41),9.6),u0=on(mix(x0,x3,.5),16.6),u1=on(mix(mix(x1,x2,.5),u0,.18),16.6);paint('#c9b59a',PLASTER,()=>wall([x0,x1,x2,x3].map(g=>[g[0],g[1]]),8.6,9.6));cap([[x0,x1,u1,u0],[x1,x2,u1],[x2,x3,u0,u1]],9.5,{ink:'#666e75',over:.55,skirt:{ink:'#c9b59a',kind:PLASTER}});paint('#c9b59a',PLASTER,()=>k.tri(...[x3,x0,u0].map(([x,z,y])=>[x,y,z]),[[0,0],[9,0],[4.5,7]]))
    hoods([c[1],c[2],q,r],[[.3,.45],[.7,.45]]);hoods([c[2],a,v,q],[[.45,.45]]);for(const [x,z] of [[-43,65.7],[-36,65.6],[-26,63],[-16,59.8]])flue(x,z,11,17.6,.8,85)
  })
  k.using(story(['Gates and lower court','Tore und unterer Hof'],['The way up passes two gate towers and climbs along the wall to the lower court.','Der Weg führt durch zwei Tortürme und an der Mauer entlang hinauf.']),()=>{
    const g1=[[-53,-71.4],[-54.6,-65.8],[-48.8,-63.6],[-47.2,-69.2]],g2=[[-39.4,-67.2],[-39.4,-61.4],[-33.6,-61.4],[-33.6,-67.2]],g3=[[-25.4,32.4],[-28.4,38],[-22.6,41.2],[-19.6,35.8]],F1=facesOf(g1),F2=facesOf(g2),F3=facesOf(g3),small=hole(.8,1.2)
    tower(g1,-13,2.3,9,[...rows(F1[1],[[-7.9,[3.1],gate(3.2,4.1)],[-.6,[3.1],small]]),...rows(F1[3],[[-7.9,[3],gate(3.2,4.1)],[-.6,[3],small]]),...rows(F1[0],[[-1,[2.9],small]])],{ink:'#d9cba9'})
    tower(g2,-2,13.6,19.8,[...rows(F2[1],[[4.2,[3.7],hole(2,2.6,{kind:'pointed',back:'door'})],[10,[2.9],small]]),...rows(F2[0],[[9.3,[2.7],small],[4.6,[2.8],small]])],{ink:'#d9cba9'})
    tower(g3,-6,14.8,22.4,[...rows(F3[1],[[2.2,[3.1],gate(3.1,4.4)],[9.8,[2.2,4.2],hole(.8,1.6)],[13.1,[2.7,3.9],hole(.6,.8)]]),...rows(F3[3],[[2.4,[3],gate(3.1,4.4)]]),...rows(F3[0],[[10.8,[2.4,4.2],small],[1,[4],small]])],{ink:'#d9cba9'});corners(g3,2.5,14.5)
    turret(-4.6,53.1,3.4,-5,5.3,10.7,23)
    // The high wall between the courts, with its gate.
    const a=[-22.4,40.6],b=[-10.3,54.2],f=face(a,b);paint('#d9cba9',PLASTER,()=>wall([a,b,f.at(f.long,-1.6),f.at(0,-1.6)],-1,12.8,rows(f,[[2.6,[9.4],gate(2.3,3.9)]])));climb([[...a,14.1],[...b,14.1]],{thick:.9,foot:12.4,ink:'#d9cba9',kind:PLASTER});loose(QUOIN,PLAIN,()=>block(f,8.9,9.9,7.6,8.8,.1))
    climb([[-10.3,54.2,13.9],[-2.8,51.2,12.6]],{thick:1.5,foot:-3})
    climb([[-28.6,38.4,3.7],[-42,49.2,3.6],[-53.5,54.6,3.8]],{thick:1.2,deep:3});climb([[-53.6,54.8,4],[-53.6,63.4,4.2]],{thick:1.1,deep:3})
    k.using({ink:'#b5a88f',kind:PAVING},()=>k.lid(COURT.slice().reverse(),2.28))
    for(const [x,z] of [[-38,55],[-33,52],[-29,49],[-25,54],[-21,50],[-31,58],[-19.5,54.5],[-43,53]])p.person(x+roll(),z+roll(),2.3,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)],turn:roll()*360})
  })

  /* ---- Well tower ---- */
  k.using(story(['Well Tower','Brunnenturm'],['The well stands in its own tower at the lowest end of the castle. This tower belongs to the first parts that were built.','Der Brunnen steht in einem eigenen Turm am tiefsten Ende der Burg. Dieser Turm gehört zu den ersten Bauteilen.']),()=>{
    const c=[-94.4,66],R=4.6,d=[.53,.85],half=arc(...c,R,238,418,18),out=q=>[q[0]+d[0]*3.4,q[1]+d[1]*3.4],ring=[...half,out(half.at(-1)),out(half[0])]
    paint('#d6c9ab',PLASTER,()=>wall(ring,-34,-4.6,[[side(...c,R,290,1).at(.5),-11,'rect',.6,2,.5,'dark'],[side(...c,R,340,1).at(.5),-12,'rect',.6,1.8,.5,'dark']]))
    const r0=on([c[0]+d[0]*.4,c[1]+d[1]*.4],6.2),r1=on([c[0]+d[0]*1.9,c[1]+d[1]*1.9],6.2),o=ring.map(q=>on(q,-4.6)),b=ring.map(q=>on(mix(q,[c[0]+d[0]*1.6,c[1]+d[1]*1.6],.3),-1.5)),n=ring.length
    cap([...o.map((q,i)=>[q,o[(i+1)%n],b[(i+1)%n],b[i]]),...half.slice(1).map((_,i)=>[b[i],b[i+1],r0]),[b[n-3],b[n-2],r1,r0],[b[n-2],b[n-1],r1],[b[n-1],b[0],r0,r1]],-4.7,{ink:BLUE,over:.5});for(const q of [r0,r1])point(q[0],6.2,q[1],1.5)
    climb([[-62.8,64.6,-4.6],[-75,66.4,-6.4],[-89.6,69,-6]],{deep:3});climb([[-92.6,70.6,-4.4],[-90.4,79,-5]],{deep:3});climb([[-90.4,79,-5.4],[-82,76.4,-6],[-74.5,73.9,-6],[-61.5,72.4,-4]],{thick:1.5,deep:3})
    climb([[-53.8,54.4,2.6],[-60.6,57.6,.8],[-63.2,62,.5],[-63,67.5,0],[-61.4,72.4,-.4],[-52.4,72.8,-.4]],{thick:1.3,deep:4})
  })

  /* ---- Walls ---- */
  k.using(story(['Walls','Mauern'],['Walls with merlons climb the ridge from the lower court to the Great Tower. An outer wall below them guards the eastern and southern slope.','Mauern mit Zinnen steigen auf dem Grat vom unteren Hof zum Großen Turm. Darunter schützt eine äußere Mauer den Ost- und Südhang.']),()=>{
    climb([[-10.4,-52,36],[-10.8,-46,33.5],[-11.7,-34,28.8],[-12.6,-14.4,27]],{thick:1.6,deep:4});climb([[-12.6,-14.4,25],[-12.2,-6,21.2],[-10.2,3,17.4],[-9.2,13,14.8],[-9.4,21.5,14.4],[-14.5,29.4,14.6],[-20.2,36,14]],{thick:1.5,deep:4})
    climb([[-12.4,-14.2,28],[4,-15.6,28],[20.8,-20.6,27.4]],{thick:1.3,deep:5})
    climb([[31.2,9.9,17],[27.6,1,17.8],[24.2,-7,18.8],[21,-20.4,24.6]],{thick:1.6,deep:5});climb([[21,-20.4,25.4],[18.2,-32,25.8],[15.6,-41,30.4],[13,-53.6,35.6]],{thick:1.6,deep:5})
    // The thick wall towards the hill, and the bastion before it.
    paint(STONE,RUBBLE,()=>wall([[-10.4,-53.4],[-9.8,-49.6],[13.2,-52.6],[12.8,-57.2]],18,32.8));climb([[12.8,-56.8,35.2],[-10.4,-53,35.6]],{thick:1,foot:32})
    climb([[12.4,-57,28.6],[8.6,-69.2,28.4],[-10.7,-61.6,28.8],[-10.5,-52.8,28.8]],{merlons:false,thick:1.2,deep:5})
    climb([[-10.8,-60.4,27.4],[-22,-63.6,21],[-33.6,-65.8,15.4]],{thick:1.2,deep:3});climb([[-39.6,-62,7],[-48.6,-65,1.6]],{thick:1,deep:3})
    turret(-22.3,-64.2,2.2,12,19.4,22.6,-15);turret(-10.9,-52.4,2.5,22,36.6,40.2);turret(-12.1,-15.4,2.5,18,27.4,30.9);turret(20.9,-20.8,2.5,14,27.6,31.2,-15);turret(12.7,-55,2.4,22,36.2,39.8)
    climb([[-55,-64.4,-4.6],[-50.4,-52,-4],[-41.4,-40,-2.7],[-33.6,-25,-1.4],[-30.9,-6,-.1]],{deep:3});climb([[-30.9,-6,-.1],[-26.6,-5.6,1]],{deep:3});climb([[-26.6,-5.6,1],[-25,12,2.6],[-26.4,32.6,3.6]],{deep:3})
    climb([[-39.2,-61.6,3],[-36.4,-48,.4],[-29.8,-30,1.4],[-23.6,-11.6,5],[-13,-6.4,11.4]],{merlons:false,thick:.9,deep:2})
    climb([[49.2,27,1.6],[45.4,17,4.4],[39,8,8],[32.4,0,10.4],[28.2,-12,14],[26,-24,15.6],[23.4,-37,18.6],[20.4,-48,22.6],[13.4,-58.4,26]],{thick:1,deep:4})
    climb([[-10,60.6,1.4],[3,53.4,1.2],[18.4,47,.7],[39,38.2,.4],[47.4,32.6,.8],[49.2,27,1.4]],{thick:1.2,deep:5})
  })

  // Rock under the walls, bushes and the trees of the courts.
  k.using({ink:'#b3aea2',kind:PLAIN,loose:true},()=>{for(const [x,z,l,w,t,h] of [[-97,60,7,5,30,3],[-19,-21,8,3,10,2.6],[-21,-8,6,3,20,2]])crag(x,z,l,w,t,ground(x,z)-5,ground(x,z)+h,{lean:.45,tip:.3,n:10,rows:5})})
  for(const [x,z,h,ink] of [[-5.8,-6,15,'#53703a'],[23.5,5,15,'#4d6a36'],[-16,24,12,'#4d6a36'],[-28,14,15,'#5d7a3e'],[-47,56.5,11,'#53703a'],[-31,22,13,'#4d6a36'],[-20,-1,8,'#5d7a3e'],[-57,-61,13,'#5b3a3c'],[27,44,8,'#5d7a3e'],[10.5,51,5,'#53703a']])p.tree(x,z,{kind:'round',h,ink})
  for(const [x,z] of [[-6,13],[-3.4,20],[-18,3],[-17,9],[-19,14],[-6,19],[13,49],[24,45],[34,40],[-57,69],[-21,-30],[-26,-54]])p.tree(x,z,{kind:'bush',h:1.6+roll(),ink:'#55703a'})
  for(const [x,z] of [[-48,-56],[-38,-38],[-30,-22],[-27.6,-14],[-23,6],[-24,22],[-60,-76],[-44,-78]])p.person(x,z,ground(x,z)+.03,{coat:['#8a5a4a','#4f6a86','#c0b49a'][Math.floor(roll()*3)],turn:roll()*360})
}

export const castle=surveyed({
  id:'karlstejn',office:'cz',survey:20,name:['Karlštejn Castle','Burg Karlstein'],place:['Karlštejn, Czechia','Karlštejn, Tschechien'],spot:[14.18817,49.93945],zero:300,seed:23,reach:110,farthest:1100,
  field:[-20,0,260,260],shade:[-20,2,125],soil:{uGrass:'#5f7d3c',uDry:'#7c8a4e',uSoil:'#8a7c62',uRock:'#aaa598',uTree:'#3f5a31'},sun:[222,40],air:['#7ea9d3','#dde6ea'],
  stages:[[1899,['After the restoration, 1899','Nach der Restaurierung, 1899'],['The restoration began in 1887. Josef Mocker led it from 1892 until his death in 1899 and gave the castle the look of the time of Charles IV as he saw it. Work inside went on until 1905.','Die Restaurierung begann 1887. Josef Mocker leitete sie von 1892 bis zu seinem Tod 1899 und gab der Burg das Aussehen, das er sich für die Zeit Karls IV. vorstellte. Innen dauerten die Arbeiten bis 1905.']]],
  home:[[-10,24,2],214,14,185],mini:{view:[[-14,18,4],212,20,290],foot:-14},
  sights:[
    [['From the south-west','Von Südwesten'],[-16,20,0],228,28,190],[['The Great Tower','Der Große Turm'],[3,46,-35],250,8,95],[['Marian Tower and palace','Marienturm und Palast'],[10,20,24],262,24,85],[['Palace above the valley','Der Palast über dem Tal'],[16,12,40],172,8,85],
    [['Lower court and burgrave','Unterer Hof und Burggraf'],[-30,5,56],190,34,80],[['Well Tower','Brunnenturm'],[-84,-6,69],222,16,75],[['From the east','Von Osten'],[14,24,-10],84,10,150]],
  story:[
    ['Charles IV, King of Bohemia and later Emperor, founded the castle in 1348. By 1355 he could live in the palace. In the early 1360s he chose it as the safe place for the treasure and relics of the Empire. Their chapel in the Great Tower was consecrated on 9 February 1365.','Karl IV., König von Böhmen und später Kaiser, gründete die Burg 1348. Um 1355 konnte er im Palast wohnen. Anfang der 1360er-Jahre bestimmte er sie zum sicheren Ort für den Schatz und die Reliquien des Reiches. Deren Kapelle im Großen Turm wurde am 9. Februar 1365 geweiht.'],
    ['In 1421 King Sigismund took the jewels to Hungary. Troops from Prague besieged the castle in 1421 and 1422 without success. The Bohemian crown jewels came back in 1436 and stayed until 22 June 1619, at the beginning of the Thirty Years’ War.','1421 brachte König Sigismund die Kleinodien nach Ungarn. Truppen aus Prag belagerten die Burg 1421 und 1422 vergeblich. Die böhmischen Kronjuwelen kehrten 1436 zurück und blieben bis zum 22. Juni 1619, dem Beginn des Dreißigjährigen Krieges.'],
    ['The castle was renewed from 1579 to 1597 under Rudolf II. The restoration that gave it its present look began in 1887. A commission of experts already criticised its method in 1901.','Von 1579 bis 1597 wurde die Burg unter Rudolf II. erneuert. Die Restaurierung, die ihr das heutige Aussehen gab, begann 1887. Schon 1901 bemängelte eine Kommission von Fachleuten ihre Methode.']
  ],
  themes:[['A',['Czechia','Tschechien']]],
  about:['Roofs, walls and the ground follow the official Czech surface and terrain models. Windows, boards and towers were measured in five air photographs from all sides, to within about half a metre. Yards, small sheds and the inner sides of the walls are simplified, and the model does not show the rooms.','Dächer, Mauern und Gelände folgen den amtlichen tschechischen Oberflächen- und Geländemodellen. Fenster, Bretterwände und Türme wurden in fünf Luftbildern von allen Seiten gemessen, auf etwa einen halben Meter genau. Höfe, kleine Schuppen und die Innenseiten der Mauern sind vereinfacht, die Räume zeigt das Modell nicht.'],
  sources:[['Karlštejn Castle, National Heritage Institute: history (in Czech)','https://www.hrad-karlstejn.cz/cs/o-hradu/historie'],['Charles University: Karlštejn Castle','https://charles700.cuni.cz/KARELEN-47.html']],
  look:{wall:['#d9cdb4',PLASTER],roof:['#93563f']},woods:[2600,.15],clear:(x,z)=>within(ZONE,x,z),land,more
})
