import {inValley} from './valley.js'
import town from './towns/koblenzschloss.js'
import {pave} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE} from './kit.js'

// The Electoral Palace in its own axes: p runs east towards the Rhine, q south, in metres from the middle of the town front.
// Plan and heights come from the official survey, the fronts are drawn by hand after photographs. Both halves mirror each other.
const WHITE='#efeef0',TRIM='#c4c1c8',LOW='#d9d7dc',ROOF='#5c5a5d',CAP='#45444a',PANE='#eeecea',HEDGE='#4b6a33',GRAVEL='#bdb6a8'
const X=-10.9,Z=-2.65,S=-.2466,A=Math.sqrt(1-S*S),at=(p,q)=>[X+p*A+q*S,Z-p*S+q*A],back=(x,z)=>[(x-X)*A-(z-Z)*S,(x-X)*S+(z-Z)*A]
const G=(a,b)=>F(at(...a),at(...b)),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),STEP=3.64
// The semicircular wings: middle, inner and outer radius.
const RING=[-64,87,41.8,55.4]
const item=(name,text)=>({item:{name,text}})

function draw(k,ground,p){
  const m=carpenter(k,{stone:WHITE,trim:TRIM,roof:ROOF,bar:PANE}),{block,loose,lights,arch,ledge,balustrade}=m
  const wall=(f,y0,y1,list,ink=WHITE)=>k.using({ink,kind:PLASTER},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list))
  const up=(ink,kind,...w)=>k.using({ink,kind},()=>k.polygon((w[1][2]-w[0][2])*(w[2][0]-w[0][0])-(w[1][0]-w[0][0])*(w[2][2]-w[0][2])>0?w:w.reverse())),P=(a,b,y)=>{const [x,z]=at(a,b);return [x,y,z]}
  const slope=(...w)=>up(ROOF,SLATE,...w.map(v=>P(...v))),disc=(f,u,y,r,o,n=14)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i*6.2832/n)*r,o,y+Math.sin(i*6.2832/n)*r)))
  /** A short roller that lies before a face, for the volutes of the capitals. */
  const roll=(f,u,y,r,o0,o1,n=12)=>{const q=(i,o)=>spot(f,u+Math.cos(i*6.2832/n)*r,o,y+Math.sin(i*6.2832/n)*r);for(let i=0;i<n;i++)k.quad(q(i,o1),q(i,o0),q(i+1,o0),q(i+1,o1));k.polygon(Array.from({length:n},(_,i)=>q(i,o1)));k.polygon(Array.from({length:n},(_,i)=>q(-i,o0)))}
  /** A tall window of the main floor: frame with ears, panel below, straight hood. */
  const tall=(f,u,{y=8.35,h=3,w=1.45}={})=>{
    loose(TRIM,PLAIN,()=>{const a=w/2,b=y+h;block(f,u-a-.5,u-a,y,b,.1);block(f,u+a,u+a+.5,y,b,.1);block(f,u-a-.5,u+a+.5,b,b+.5,.1);for(const s of [-1,1])block(f,u+s*(a+.55)-.07,u+s*(a+.55)+.07,b-.35,b+.5,.1);block(f,u-a-.4,u+a+.4,b+.5,b+.78,.06);block(f,u-a-.66,u+a+.66,b+.78,b+.92,.3);block(f,u-a-.76,u+a+.76,b+.92,b+1.05,.42);block(f,u-a-.6,u+a+.6,y-.2,y,.2);block(f,u-a-.45,u+a+.45,6.85,y-.2,.07)})
    return lights(f,u,y,{n:1,w,h,kind:'rect',deep:.3,over:false,sill:false,bars:[4,4,PANE]})
  }
  const small=(f,u)=>{loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.72-.17,u+s*.72+.17,15.55,16.95,.05);block(f,u-.55,u+.55,16.7,16.95,.05)});return lights(f,u,15.72,{n:1,w:1.1,h:.98,kind:'rect',deep:.25,over:false,sill:false,bars:[2,2,PANE]})}
  /** A window with a round top in a shallow arched field, or an open arch of the walk before the house. */
  const low=(f,u,{y=1.3,top=5.35,w=1.6,open=false}={})=>{
    loose(TRIM,PLAIN,()=>{arch(f,u,open?4.35:y,4.35,1.27,.34,.12,14);for(const s of [-1,1])if(open)block(f,u+s*1.55-.28,u+s*1.55+.28,4.1,4.4,.14)})
    if(open)return [[f.at(u),-.05,'round',2.5,5.65,.55,'open']]
    loose(TRIM,PLAIN,()=>block(f,u-1.1,u+1.1,y-.2,y,.14));return lights(f,u,y,{n:1,w,h:top-y,kind:'round',deep:.3,over:false,sill:false,bars:[4,5,PANE]})
  }
  /** Belts and cornices of a front, i and j: 0 where it ends at another wall. */
  const ledges=(f,i=1,j=1,foot=-1.6)=>{
    const L=f.long,b=(y0,y1,o,ink=TRIM)=>loose(ink,PLAIN,()=>block(f,-o*i,L+o*j,y0,y1,o))
    b(6.5,6.68,.08);b(6.68,6.85,.16);b(14.35,14.5,.06);b(14.95,15.1,.16);b(15.1,15.25,.38);b(15.25,15.42,.52);b(17.25,17.4,.12,WHITE);b(17.4,18.35,.06,WHITE);b(18.35,18.55,.3,WHITE);b(18.55,18.75,.5,WHITE);b(foot,.35,.12,LOW)
  }
  const lisene=(f,u,w=1.5)=>{loose(LOW,PLASTER,()=>block(f,u-w/2,u+w/2,.35,14.95,.12));loose(TRIM,PLAIN,()=>{block(f,u-w/2-.06,u+w/2+.06,14.1,14.35,.2);block(f,u-w/2,u+w/2,15.42,17.4,.1)})}
  /** One whole front: arches or windows below, the main floor, the attic. */
  const range=(f,us,{open=false,y0=-2,i=1,j=1,cellar=false}={})=>{
    wall(f,y0,18.6,us.flatMap(u=>[...low(f,u,{open,y:cellar?1.3:.75}),...tall(f,u),...small(f,u)]));ledges(f,i,j,y0+.4)
    if(cellar)loose('#33343a',PLAIN,()=>{for(const u of us)k.polygon([[-.55,-.75],[.55,-.75],[.55,-.35],[.3,-.05],[-.3,-.05],[-.55,-.35]].map(([a,y])=>spot(f,u+a,.14,y)))})
    // The rusticated ground floor is a shade darker than the wall above it.
    loose(LOW,PLASTER,()=>{const e=[0,...us.flatMap(u=>[u-1.61,u+1.61]).sort((a,b)=>a-b),f.long];for(let n=0;n<e.length;n+=2)if(e[n+1]-e[n]>.05)block(f,e[n],e[n+1],.35,4.1,.05)})
    loose(TRIM,PLAIN,()=>{const e=[0,...us.flatMap(u=>[u-1.61,u+1.61]).sort((a,b)=>a-b),f.long];for(let n=0;n<e.length;n+=2)if(e[n+1]-e[n]>.05)block(f,e[n],e[n+1],4.1,4.35,.1)})
  }
  /** The round eye of a dormer in its hood, on a slope that rises from the eaves (f) at 18.7 by `s` metres for each metre. */
  const eye=(f,u,y,s)=>{
    const o=-(y-18.7)/s-.05,r=.42,q=(a,b,d)=>spot(f,u+a,o-d,y+b),n=8,bow=line(0,Math.PI,n+1).map(t=>[Math.cos(t)*.82,.75+Math.sin(t)*.72])
    loose('#dfdde0',PLAIN,()=>{k.polygon([q(-.82,-.15,0),q(.82,-.15,0),...bow.map(([a,b])=>q(a,b,0))]);block(f,u-1.05,u+1.05,y-.12,y+.1,o+.12,o-.4)})
    loose('#9b989d',PLAIN,()=>{for(let i=0;i<n;i++)k.beam(q(...bow[i],-.03),q(...bow[i+1],-.03),.16,.2)});loose('#2d3138',GLASS,()=>k.polygon(Array.from({length:12},(_,i)=>q(Math.cos(i*.5236)*r,.72+Math.sin(i*.5236)*r,-.04))))
    loose(ROOF,SLATE,()=>{for(let i=0;i<n;i++){const [a,b]=[bow[i],bow[i+1]],d=v=>Math.max(.1,v/s);k.quad(q(...a,-.05),q(a[0],a[1],d(a[1])),q(b[0],b[1],d(b[1])),q(...b,-.05))}for(const e of [-1,1]){const w=[q(e*.82,-.15,0),q(e*.82,.75,0),q(e*.82,.75,.75/s)];k.polygon(e<0?w:w.reverse())}})
  }
  /** An Ionic column, d: from the face to its middle. */
  const column=(f,u,d,r,y0,y1)=>{
    const [x,z]=f.at(u,d),c=y1-r*.95
    loose('#e4e2e6',PLAIN,()=>{k.box(f.frame(u,d),r*2.75,r*2.75,y0,y0+.35);k.cone(x,z,r*1.35,r*1.3,y0+.35,y0+.62,20);k.cone(x,z,r*1.12,r*1.02,y0+.62,y0+.9,20)})
    k.using({ink:'#e9e7ea',kind:PLAIN},()=>{k.cone(x,z,r,r*.97,y0+.85,y0+5,20);k.cone(x,z,r*.97,r*.84,y0+5,c,20)})
    loose('#e4e2e6',PLAIN,()=>{k.cone(x,z,r*.9,r*1.12,c-.05,c+r*.4,16);for(const o of [d-r*1.02,d+r*.62]){for(const s of [-1,1])roll(f,u+s*r*1.02,c+r*.3,r*.42,o,o+r*.4);block(f,u-r,u+r,c+r*.34,c+r*.68,o+r*.4,o)}k.box(f.frame(u,d),r*2.6,r*2.5,c+r*.68,y1)})
  }
  const teeth=(f,a,b,y,o)=>{const n=Math.round((b-a)/.42),e=(b-a)/n;for(let i=0;i<n;i++)block(f,a+(i+.22)*e,a+(i+.78)*e,y,y+.24,o,0)}

  const wing=line(17.9,54.3,11),pav=line(5,21.6,5)
  for(const s of [1,-1]){
    const M=(a,b)=>s>0?G([a[0],a[1]],[b[0],b[1]]):G([b[0],-b[1]],[a[0],-a[1]]),mir=(f,us)=>s>0?us:us.map(u=>f.long-u)
    k.using(item(['Town side with its arcade','Stadtseite mit Bogengang'],['Eleven arches on each side open to a walk along the ground floor. Peyre gave up a third full storey and set the small windows under the roof instead.','Elf Bögen auf jeder Seite öffnen sich zu einem Gang im Erdgeschoss. Auf ein drittes volles Geschoss verzichtete Peyre und setzte stattdessen die kleinen Fenster unter das Dach.']),()=>{
      const f=M([0,16.1],[0,56.2]),us=mir(f,wing.map(q=>q-16.1));range(f,us,{open:true,i:0,j:0,y0:-1})
      // The walk behind the arches: inner wall with glazed doors, floor and ceiling.
      const g=M([3.2,16.1],[3.2,56.2]);wall(g,0,6.3,us.flatMap(u=>{loose('#dcdadf',PLAIN,()=>arch(g,u,.2,4.2,.95,.2,.08,10));return lights(g,u,.25,{n:1,w:1.75,h:4.9,kind:'round',deep:.2,over:false,sill:false,bars:[4,7,PANE]})}),'#e9e7e6')
      up('#e3e1e0',PLASTER,...[[.3,16.1],[3.4,16.1],[3.4,56.2],[.3,56.2]].map(([a,b])=>P(a,s*b,.22)));k.using({ink:'#e3e1e0',kind:PLASTER},()=>{const w=[P(.2,s*16.1,6.2),P(3.3,s*16.1,6.2),P(3.3,s*56.2,6.2),P(.2,s*56.2,6.2)];k.polygon(s>0?w:w.reverse())})
      for(const q of [16.1,56.2]){const e=q<20?M([3.2,q],[.1,q]):M([.1,q],[3.2,q]);wall(q<20?G(...(s>0?[[3.2,q],[.1,q]]:[[.1,-q],[3.2,-q]])):G(...(s>0?[[.1,q-.02],[3.2,q-.02]]:[[3.2,.02-q],[.1,.02-q]])),0,6.3,[],'#e9e7e6')}
      const e=M([22.1,56.2],[22.1,16.1]);range(e,mir(e,wing.map(q=>56.2-q)),{cellar:true,i:0,j:0,y0:-3})
    })
    k.using(item(s>0?['South pavilion','Südlicher Eckbau']:['North pavilion','Nördlicher Eckbau'],['The corners stand forward a little on both sides, and flat platforms with railings crown their roofs.','Die Ecken treten auf beiden Seiten ein wenig vor, ihre Dächer tragen flache Plattformen mit Geländern.']),()=>{
      const f=M([-2.3,56.2],[-2.3,82.8]);range(f,mir(f,pav));const e=M([23.9,82.8],[23.9,56]);range(e,mir(e,pav),{cellar:true,y0:-3});const c=M([-2.3,82.8],[23.9,82.8]);range(c,mir(c,line(9.4,22.8,4)),{y0:-3})
      const a=s>0?G([0,56.2],[-2.3,56.2]):G([-2.3,-56.2],[0,-56.2]),b=s>0?G([23.9,56],[22.1,56]):G([22.1,-56],[23.9,-56]);for(const h of [a,b]){wall(h,-2.6,18.6,[]);ledges(h,h===a?0:0,0)}
      for(const h of [f,e])for(const u of [.75,h.long-.75])lisene(h,u);for(const u of [.75,c.long-.75])lisene(c,u)
      // Hipped roof up to the platform.
      const E=18.7,o=-2.85,r=24.45,T=28,t=[7.3,14.8,64.2,74.8],q=(a,b,y)=>[a,s*b,y]
      slope(q(o,55.65,E),q(o,83.35,E),q(t[0],t[3],T),q(t[0],t[2],T));slope(q(r,55.45,E),q(r,83.35,E),q(t[1],t[3],T),q(t[1],t[2],T));slope(q(o,83.35,E),q(r,83.35,E),q(t[1],t[3],T),q(t[0],t[3],T));slope(q(o,55.65,E),q(1,55.65,E),q(t[0],t[2],T));slope(q(r,55.45,E),q(20,55.45,E),q(t[1],t[2],T))
      const box=(d,y)=>[[t[0]-d,t[2]-d],[t[1]+d,t[2]-d],[t[1]+d,t[3]+d],[t[0]-d,t[3]+d]].map(([a,b])=>P(a,s*b,y)),R=[box(0,27.6),box(.12,29.5),box(.4,29.55),box(.4,29.8)]
      for(let i=0;i<3;i++)for(let j=0;j<4;j++){const w=[R[i][j],R[i][(j+1)%4],R[i+1][(j+1)%4],R[i+1][j]];k.using({ink:i?CAP:ROOF,kind:i?PLAIN:SLATE},()=>k.polygon(s>0?w.reverse():w))}
      up('#7d7b7c',PLAIN,...R[3]);loose('#6e6f74',IRON,()=>{const w=[box(.1,29.8),box(.1,30.3),box(.1,30.85)];for(let j=0;j<4;j++){for(const h of [1,2])k.beam(w[h][j],w[h][(j+1)%4],.06);for(let i=0;i<5;i++){const c=(a,b)=>a.map((v,n)=>v+(b[n]-v)*i/5);k.beam(c(w[0][j],w[0][(j+1)%4]),c(w[2][j],w[2][(j+1)%4]),.06)}}const [x,z]=at(11,s*69.5);k.cone(x,z,.09,.04,29.8,34.5,6)})
      for(const u of mir(f,[5,13.3,21.6]))eye(f,u,19.9,.92);for(const u of mir(f,[9.2,17.4]))eye(f,u,22.4,.92);for(const u of mir(e,[5,13.3,21.6]))eye(e,u,19.9,.98);for(const u of mir(e,[9.2,17.4]))eye(e,u,22.4,.98);for(const u of mir(c,[7,13.1,19.2]))eye(c,u,19.9,1.08);for(const u of mir(c,[10,16.2]))eye(c,u,22.4,1.08)
    })
    k.using(item(['Main roof','Hauptdach'],['Two rows of small round dormers light the attic. The palace burnt out in 1944, and the roof was built again in 1950 and 1951.','Zwei Reihen kleiner runder Gauben belichten den Dachraum. Das Schloss brannte 1944 aus, das Dach wurde 1950 und 1951 neu gebaut.']),()=>{
      const E=18.7,T=27.7,q=(a,b,y)=>[a,s*b,y];slope(q(-.55,0,E),q(-.55,56.4,E),q(1.2,60,E+1.4),q(7.4,65,25.1),q(11.05,65,T),q(11.05,0,T));slope(q(22.65,8,E),q(22.65,56.4,E),q(20.8,60,E+1.4),q(14.7,65,25.1),q(11.05,65,T),q(11.05,8,T))
      loose(CAP,PLAIN,()=>k.beam(P(11.05,s*9,T+.03),P(11.05,s*64.3,T+.03),.3,.2));const f=M([0,0],[0,56.2]),e=M([22.1,56.2],[22.1,0])
      for(const q of line(19.7,52.5,5)){eye(f,s>0?q:f.long-q,19.9,.78);eye(e,s>0?e.long-q:q,19.9,.78)}for(const q of [...line(23.4,48.8,4)]){eye(f,s>0?q:f.long-q,22.3,.78);eye(e,s>0?e.long-q:q,22.3,.78)}for(const q of [8.6])eye(f,s>0?q:f.long-q,22.3,.78)
    })
    round(s,M,mir)
  }

  // The house behind the columns on the town side.
  k.using(item(['Portico on the town side','Säulenhalle zur Stadt'],['Eight Ionic columns, each over 14 metres high, stand before the main door.','Acht ionische Säulen, jede über 14 Meter hoch, stehen vor dem Hauptportal.']),()=>{
    const f=G([0,-16.1],[0,16.1]),us=line(-13.8,13.8,7).map(q=>q+16.1),list=us.flatMap(u=>{loose(TRIM,PLAIN,()=>arch(f,u,.3,4.2,1.02,.32,.12,14));return [...lights(f,u,.35,{n:1,w:1.95,h:4.85,kind:'round',deep:.4,over:false,sill:false,bars:[4,6,PANE]}),...tall(f,u,{y:u===us[3]?7.4:8.35,h:u===us[3]?3.95:3})]})
    wall(f,-1,15.1,list);loose(TRIM,PLAIN,()=>{block(f,0,f.long,6.5,6.85,.12);block(f,0,f.long,-.6,.45,.12)})
    // Balcony over the main door.
    const c=16.1;loose(TRIM,PLAIN,()=>{block(f,c-2.1,c+2.1,7.1,7.38,1.15);for(const e of [-1.35,1.35])block(f,c+e-.24,c+e+.24,5.4,7.1,1,0,.15)});loose('#2f2f33',IRON,()=>{for(let i=0;i<=20;i++){const u=c-2+i*.2;k.beam(spot(f,u,1.05,7.4),spot(f,u+(i%2?.1:-.1),1.12,8.35),.04)}k.beam(spot(f,c-2,1.08,8.35),spot(f,c+2,1.08,8.35),.07,.07);for(const e of [-2,2]){k.beam(spot(f,c+e,0,8.35),spot(f,c+e,1.08,8.35),.06);k.beam(spot(f,c+e,1.05,7.4),spot(f,c+e,1.05,9.9),.07);const [x,z]=f.at(c+e,1.05);k.cone(x,z,.12,.2,9.9,10.35,6);k.cone(x,z,.2,.03,10.35,10.6,6)}})
    // Floor of the hall with a low step, the columns, and what they carry.
    const ring=(a,b,h)=>[at(a,-h),at(b,-h),at(b,h),at(a,h)];k.using({ink:'#a9a6a4',kind:PAVING},()=>{k.solid(ring(-7.6,.1,17.1).reverse(),-.8,.42)})
    const g=G([-6.2,-17],[-6.2,17]);for(const q of line(-16.05,16.05,8))column(g,q+17,0,.76,.42,14.95)
    for(const e of [-1,1]){const h=e>0?G([-6.2,17],[0,17]):G([0,-17],[-6.2,-17]);loose('#e4e2e6',PLAIN,()=>{const u=e>0?h.long-.45:.45;block(h,u-.55,u+.55,.32,14,-.4,-1.6);block(h,u-.65,u+.65,14,14.95,-.3,-1.7)})}
    const beam=(h,a,b,y0,y1,o,ink=WHITE)=>loose(ink,PLAIN,()=>block(h,-o*a,h.long+o*b,y0,y1,o)),R=[[-7,-17],[-7,17],[0,17],[0,-17]];k.using({ink:WHITE,kind:PLASTER},()=>k.solid(R.map(v=>at(...v)),14.95,18.2))
    for(const [h,a,b] of [[G(R[0],R[1]),1,1],[G(R[1],R[2]),1,0],[G(R[3],R[0]),0,1]]){beam(h,a,b,14.95,15.5,.06);beam(h,a,b,15.5,15.65,.14,TRIM);beam(h,a,b,16.9,17.05,.12,TRIM);loose(WHITE,PLAIN,()=>teeth(h,0,h.long,17.05,.3));beam(h,a,b,17.3,17.55,.7);beam(h,a,b,17.55,17.85,.95);beam(h,a,b,17.85,18.2,.15)
      // The breastwork: closed parts with balusters between them.
      const L=h.long,n=L>20?7:1,w=L/n;loose(WHITE,PLAIN,()=>{block(h,0,L,18.2,18.4,.1,-.4);block(h,0,L,19.25,19.45,.16,-.44);if(n>1)for(let i=0;i<=n;i++){const u=i*w,e=i&&i<n?1.35:1.6;block(h,Math.max(0,u-e),Math.min(L,u+e),18.35,19.3,.06,-.34)}else block(h,0,L,18.35,19.3,.06,-.34)});if(n>1)for(let i=0;i<n;i++)balustrade(h,i*w+1.35,(i+1)*w-1.35,18.35,{h:.95,every:9,step:.33,out:-.14,ink:WHITE})}
    up('#8b8a8c',PLAIN,P(-6.8,-16.8,18.6),P(.2,-16.8,18.6),P(.2,16.8,18.6),P(-6.8,16.8,18.6))
    for(const [q,inks] of [[-11.5,['#2f4f9b']],[-3.8,['#2b2b2e','#c33a35','#d8b13c']],[3.8,['#b8353a','#e4e1dc']],[11.5,[]]]){const [x,z]=at(-6.4,q);m.flag(x,18.5,z,7.6,inks,20)}
  })
  k.using(item(['Rhine front','Rheinseite'],['Six columns under a relief: Father Rhine and Mother Moselle rest on both sides of the electoral arms with their lions. The court sculptor Sebastian Pfaff of Mainz made it.','Sechs Säulen unter einem Relief: Vater Rhein und Mutter Mosel ruhen zu beiden Seiten des kurfürstlichen Wappens mit seinen Löwen. Der Mainzer Hofbildhauer Sebastian Pfaff schuf es.']),()=>{
    const f=G([27.1,16.1],[27.1,-16.1]),c=16.1,us=line(-9.8,9.8,5).map(q=>q+c),list=us.flatMap(u=>{
      loose(TRIM,PLAIN,()=>{arch(f,u,4.1,4.4,1.3,.34,.14,14);block(f,u-1.65,u+1.65,6.5,6.7,.2);block(f,u-1.5,u+1.5,6.9,7.9,.12);for(const s of [-1,1])block(f,u+s*1.2-.2,u+s*1.2+.2,6.9,8.1,.5,0,.15);block(f,u-1.65,u+1.65,8.05,8.3,.55);block(f,u-1.2,u-.95,8.35,12.95,.1);block(f,u+.95,u+1.2,8.35,12.95,.1);block(f,u-1.25,u+1.25,12.95,13.25,.12)})
      return [...lights(f,u,.4,{n:1,w:2.1,h:5.05,kind:'round',deep:.4,over:false,sill:false,bars:[4,6,PANE]}),...lights(f,u,8.35,{n:1,w:1.9,h:4.6,kind:'rect',deep:.35,over:false,sill:false,bars:[4,5,PANE]})]})
    wall(f,-3,15.5,list)
    for(const s of [1,-1]){const h=s>0?G([22.1,16.1],[27.1,16.1]):G([27.1,-16.1],[22.1,-16.1]);loose(TRIM,PLAIN,()=>arch(h,2.5,.9,4.4,1.1,.3,.12,12));wall(h,-3,15.5,[...lights(h,2.5,.9,{n:1,w:1.6,h:4.4,kind:'round',deep:.35,over:false,sill:false,bars:[4,5,PANE]}),...lights(h,2.5,8.35,{n:1,w:1.6,h:4,kind:'rect',deep:.35,over:false,sill:false,bars:[4,4,PANE]})]);loose(TRIM,PLAIN,()=>{block(h,1.2,3.8,6.6,6.85,.25);block(h,1.3,3.7,8,8.3,.4);block(h,1.4,1.65,8.3,12.35,.1);block(h,3.35,3.6,8.3,12.35,.1);block(h,1.35,3.65,12.35,12.65,.14)})}
    // Cornice all around, then the attic with the relief; its sides rise over the main roof.
    const A0=[[27.1,16.1],[27.1,-16.1]];k.using({ink:WHITE,kind:PLASTER},()=>k.solid([[12,16.1],[27.1,16.1],[27.1,-16.1],[12,-16.1]].map(v=>at(...v)),15.4,23.4))
    const sides=[[f,1,1],[G([12,16.1],A0[0]),0,1],[G(A0[1],[12,-16.1]),1,0]],beam=(y0,y1,o,ink=WHITE)=>{for(const [h,a,b] of sides)loose(ink,PLAIN,()=>block(h,-o*a,h.long+o*b,y0,y1,o))}
    beam(15,15.15,.1,TRIM);beam(15.7,16,.55);beam(16,16.2,.75,TRIM);for(const [h] of sides)loose(WHITE,PLAIN,()=>teeth(h,h===sides[1][0]?10:0,h===sides[2][0]?h.long-10:h.long,15.42,.34));beam(22.7,22.9,.12,TRIM);beam(22.9,23.15,.4);beam(23.15,23.45,.62)
    // The columns stand on a landing with steps to the garden.
    const g=G([30.1,13.5],[30.1,-13.5]);for(const q of line(-12.25,12.25,6))column(g,q+13.5,0,.8,.32,14.6)
    const T=(a,w)=>[[26,w],[a,w],[a,-w],[26,-w]].map(v=>at(...v));for(let i=0;i<8;i++)k.using({ink:'#96928c',kind:PAVING},()=>k.solid(T(31.6+i*.42,14.4+i*.42),-2,.32-i*.145))
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid([[27,13.2],[30.9,13.2],[30.9,-13.2],[27,-13.2]].map(v=>at(...v)),14.6,18.4));for(const [h,a,b] of [[G([30.9,13.2],[30.9,-13.2]),1,1],[G([27.1,13.2],[30.9,13.2]),0,1],[G([30.9,-13.2],[27.1,-13.2]),1,0]]){const w=(y0,y1,o,ink=WHITE)=>loose(ink,PLAIN,()=>block(h,-o*a,h.long+o*b,y0,y1,o));w(15.2,15.35,.08,TRIM);w(15.35,15.5,.16,TRIM);loose(WHITE,PLAIN,()=>teeth(h,0,h.long,17.1,.3));w(16.95,17.1,.14,TRIM);w(17.36,17.6,.7);w(17.6,17.95,.98);w(17.95,18.4,.2,TRIM)}
    relief(f.part(c-10.6,c+10.6,.02))
    // Its roof meets the main roof behind.
    const E=23.45,T1=28,H=16.75,q=(a,b,y)=>[a,b,y];slope(q(27.75,H,E),q(27.75,-H,E),q(20.4,-9.1,T1),q(20.4,9.1,T1));for(const s of [1,-1])slope(q(27.75,s*H,E),q(16,s*H,E),q(11.05,s*10.2,27.35),q(11.2,s*9.1,T1),q(20.4,s*9.1,T1))
    const box=(d,y)=>[[11.2-d,-9.1-d],[20.4+d,-9.1-d],[20.4+d,9.1+d],[11.2-d,9.1+d]].map(([a,b])=>P(a,b,y)),R=[box(0,26.4),box(.15,29.5),box(.45,29.55),box(.45,29.8)];for(let i=0;i<3;i++)for(let j=0;j<4;j++)k.using({ink:i?CAP:ROOF,kind:i?PLAIN:SLATE},()=>k.polygon([R[i][j],R[i][(j+1)%4],R[i+1][(j+1)%4],R[i+1][j]].reverse()));up('#77787b',PLAIN,...R[3])
    loose('#4c6373',GLASS,()=>{for(const a of [13,17.2])k.polygon([[a,-6],[a+3,-6],[a+3,6],[a,6]].map(([a,b])=>P(a,b,29.84)).reverse())})
  })

  /** Father Rhine, trophies, drapery with the arms and two lions, trophies, Mother Moselle. */
  function relief(f){
    const L=f.long,c=L/2,y=19.1,ink='#dddbe0',B=(a,b,u,v,w,d=.22)=>k.beam(spot(f,a,.1,y+b),spot(f,u,.1,y+v),w,d),ball=(u,v,r,o=.2)=>{const n=9,q=(i,e,d)=>spot(f,u+Math.cos(i*6.2832/n)*r*e,d,y+v+Math.sin(i*6.2832/n)*r*e);for(let i=0;i<n;i++)k.quad(q(i,1,0),q(i+1,1,0),q(i+1,.7,o),q(i,.7,o));k.polygon(Array.from({length:n},(_,i)=>q(i,.7,o)))}
    loose('#c9c6cd',PLAIN,()=>block(f,0,L,y,y+2.9,.02));loose(WHITE,PLAIN,()=>{block(f,-.3,L+.3,y-.25,y,.4);block(f,-.3,L+.3,y+2.9,y+3.05,.22);for(const u of [-.3,L])block(f,u,u+.3,y,y+2.9,.22)})
    loose(ink,PLAIN,()=>{
      for(const s of [-1,1]){const e=u=>c+s*u
        // Reclining god: legs outstretched towards the middle, body upright, head, arm, urn.
        B(e(9.7),.45,e(8.2),.6,.6,.3);B(e(8.2),.6,e(6.9),.25,.35,.26);B(e(8.7),.4,e(7.3),.95,.34,.26);B(e(9.6),.5,e(9.3),1.65,.62,.3);ball(e(9.15),2.05,.3);B(e(9.2),1.6,e(8.3),1.3,.2,.2);B(e(9.7),1.5,e(10.2),.8,.2,.2)
        // Harp and trophies, crossing.
        B(e(8),1.2,e(7.7),2.4,.14);B(e(7.7),2.4,e(7.1),1.5,.12);B(e(8),1.2,e(7.1),1.5,.12);B(e(7),.5,e(4.9),2,.16);B(e(6.9),1.7,e(4.6),.7,.16);B(e(6.6),2,e(5.2),.4,.13);B(e(5),2.2,e(4.7),1.6,.3);ball(e(5.8),.5,.32);ball(e(5.1),.45,.26)
        // Drapery that hangs in two bows, and a lion.
        for(let i=0;i<8;i++){const h=t=>2.55-.5*Math.sin(t*Math.PI);B(e(1.1+i*.41),h(i/8),e(1.1+(i+1)*.41),h((i+1)/8),.42,.2)}B(e(4.35),2.5,e(4.2),1.1,.34,.22)
        B(e(3.6),.85,e(2.1),.95,.72,.34);ball(e(1.75),1.25,.46,.2);B(e(2.1),.7,e(1.45),.2,.24,.3);B(e(3.5),.6,e(3),.15,.3,.28);B(e(3.7),.95,e(4.1),1.3,.1,.14)
      }
      const oval=(r,o)=>k.polygon(Array.from({length:16},(_,i)=>spot(f,c+Math.cos(i*.3927)*r,o,y+1.3+Math.sin(i*.3927)*r*1.3)));oval(.98,.24)
      for(const s of [-1,0,1])ball(c+s*.4,2.75,.17,.2)
    });loose('#bab7bf',PLAIN,()=>{const n=16;k.polygon(Array.from({length:n},(_,i)=>spot(f,c+Math.cos(i*.3927)*.74,.26,y+1.3+Math.sin(i*.3927)*.98)))});loose(ink,PLAIN,()=>{block(f,c-.05,c+.05,y+.4,y+2.2,.29,.2);block(f,c-.68,c+.68,y+1.25,y+1.35,.29,.2)})
  }

  /** One semicircular wing with its two end houses. */
  function round(s,M,mir){
    const [cp,cq,r0,r1]=RING,E=8.75,on=(r,t)=>[cp+Math.cos(t)*r,cq+Math.sin(t)*r],two=(f,u,door)=>{loose(TRIM,PLAIN,()=>{for(const [y,h] of [[.75,2.75],[5.05,1.95]]){for(const e of [-1,1])block(f,u+e*.77-.12,u+e*.77+.12,y,y+h,.05);block(f,u-.89,u+.89,y+h,y+h+.2,.05);block(f,u-.95,u+.95,y-.15,y,.14)}});return [...lights(f,u,door?.15:.75,{n:1,w:1.3,h:door?3.35:2.75,kind:'rect',deep:.25,over:false,sill:false,bars:[2,4,PANE]}),...lights(f,u,5.05,{n:1,w:1.3,h:1.95,kind:'rect',deep:.25,over:false,sill:false,bars:[2,3,PANE]})]}
    const eaves=(f,i=0,j=0)=>{loose('#b9b7bb',PLAIN,()=>block(f,-.3*i,f.long+.3*j,8.35,8.55,.22));loose('#8a898d',PLAIN,()=>block(f,-.5*i,f.long+.5*j,8.55,8.8,.5));loose(LOW,PLAIN,()=>block(f,0,f.long,-1.2,.35,.08))}
    k.using(item(s>0?['South wing','Südlicher Rundflügel']:['North wing','Nördlicher Rundflügel'],['Peyre kept the two half circles of the first plan, but made them low and plain. After the war they were rebuilt in modern forms on the old outline.','Peyre behielt die beiden Halbkreise des ersten Plans bei, machte sie aber niedrig und schlicht. Nach dem Krieg entstanden sie auf dem alten Umriss in modernen Formen neu.']),()=>{
      const n=40,t0=.03,t1=Math.PI-.03,ts=line(t0,t1,n+1),ridge=(r0+r1)/2
      for(let i=0;i<n;i++){
        const a=ts[i],b=ts[i+1],out=M(on(r1,b),on(r1,a)),inn=M(on(r0,a),on(r0,b)),mid=Math.abs(i-n/2+.5)<3
        if(i>1&&i<n-1){wall(out,-1.4,E,two(out,out.long/2));eaves(out);if(i%3===0)loose(LOW,PLAIN,()=>block(out,-.22,.22,.35,8.4,.1))}else{wall(out,-1.4,E,[]);eaves(out)}
        const g=inn.long;wall(inn,-1,E,two(inn,g/2,i%4===2||mid));eaves(inn)
        const q=(r,t,y)=>{const [a,b]=on(r,t);return [a,s*b,y]};slope(q(r1+.5,a,E),q(r1+.5,b,E),q(ridge,b,13.95),q(ridge,a,13.95));slope(q(r0-.5,a,E),q(r0-.5,b,E),q(ridge,b,13.95),q(ridge,a,13.95));if(i%5===2)loose('#8d8c90',PLAIN,()=>{const [x,,z]=P(...q(ridge+3.4,(a+b)/2,0));k.cone(x,z,.16,.16,10.9,12,7);const [u,,v]=P(...q(ridge-3.2,(a+b)/2,0));k.cone(u,v,.16,.16,11,12.1,7)})
      }
      // The gateway house in the middle of the outer side stands forward with a parapet.
      const t=1.93,[c0,c1]=[on(r1-1,t),on(r1+1.2,t)],d=[-Math.sin(t),Math.cos(t)],w=5.6,b=[[c0,-1],[c0,1],[c1,1],[c1,-1]].map(([c,e])=>[c[0]+d[0]*w*e,c[1]+d[1]*w*e]);if(s<0){k.using({ink:WHITE,kind:PLASTER},()=>k.solid(b.map(([a,e])=>at(a,s*e)).reverse(),-1.4,9.7));const f=M(b[2],b[3]);loose(TRIM,PLAIN,()=>{block(f,-.3,f.long+.3,8.9,9.3,.3);block(f,-.45,f.long+.45,9.3,9.7,.5)});for(const u of [2.2,5.6,9])m.dress(f,[[.6,[u],{n:1,w:1.3,h:2.9,kind:'rect',over:false,sill:false}],[5.05,[u],{n:1,w:1.3,h:1.95,kind:'rect',over:false,sill:false}]])}
    })
    k.using(item(['End houses of the wings','Kopfbauten der Rundflügel'],['Where the wings begin and end stand small houses with hipped roofs.','Wo die Flügel beginnen und enden, stehen kleine Häuser mit Walmdach.']),()=>{
      for(const [p0,p1,far] of [[-126.2,-105.7,1],[-22.2,4.3,0]]){
        const a=79.4,b=93.1,F1=M([p1,a],[p0,a]),L=F1.long,fs=[M([p0,a],[p0,b]),M([p1,b],[p1,a]),M([p0,b],[p1,b])],ends=far?line(2.6,L-2.6,5):[2.5,6.2,9.9,13.6,17.3];wall(F1,-1.4,E,mir(F1,ends).flatMap(u=>two(F1,u)));eaves(F1,1,1)
        fs.forEach((f,i)=>{const us=i===2?(far?[2.4,5.4]:[2.4,5.8,9.2]):line(2.6,f.long-2.6,i&&far?2:3);wall(f,-1.4,E,mir(f,us).flatMap(u=>two(f,u)));eaves(f,1,1)})
        const o=.5,q=(x,y,h)=>[x,s*y,h],r=(a+b)/2;slope(q(p0-o,a-o,E),q(p1+o,a-o,E),q(p1-6.5,r,13.9),q(p0+6.5,r,13.9));slope(q(p0-o,b+o,E),q(p1+o,b+o,E),q(p1-6.5,r,13.9),q(p0+6.5,r,13.9));slope(q(p0-o,a-o,E),q(p0-o,b+o,E),q(p0+6.5,r,13.9));slope(q(p1+o,a-o,E),q(p1+o,b+o,E),q(p1-6.5,r,13.9))
      }
    })
    // The court inside: clipped trees in a ring, beds, and a round basin.
    const flat=(ink,kind,pts,h)=>{const r=pts.map(([a,b])=>at(a,s*b)),y=Math.max(...r.map(q=>ground(...q)));k.using({ink,kind,loose:true},()=>k.lid(r,y+h))}
    for(let i=1;i<20;i++){const [x,z]=(([a,b])=>at(a,s*b))(on(35.6,i*Math.PI/20)),y=ground(x,z);loose('#5b4a36',PLAIN,()=>k.cone(x,z,.12,.1,y-.2,y+2.2,6));loose(HEDGE,LEAVES,()=>k.box({x,z,ux:1,uz:0,turn:90},2.3,2.3,y+2.1,y+4.3))}
    for(const [a,b] of [[.18,1.38],[1.76,2.96]]){const o=line(a,b,14).map(t=>on(30.5,t)),i=line(b,a,14).map(t=>on(20,t));flat('#66793f',LEAVES,[...o,...i],.12);for(let j=0;j<60;j++){const t=a+(b-a)*((j*.618)%1),r=21+((j*.37)%1)*8.6,[x,z]=(([u,v])=>at(u,s*v))(on(r,t)),y=ground(x,z);loose(['#8a9a4a','#a7894f','#6f8a4a','#b0703f'][j%4],LEAVES,()=>k.cone(x,z,.75,.15,y,y+.7+(j%3)*.35,6))}}
    if(s<0){flat('#a8a59d',PAVING,line(0,Math.PI,18).map(t=>on(11.8,t)),.12);flat('#7d9a8c',GLASS,line(.03,Math.PI-.03,18).map(t=>on(11.2,t)),.2)}else flat('#6b8047',LEAVES,line(0,Math.PI*2*17/18,18).map(t=>on(9,t)),.12)
  }

  // The terrace garden above the Rhine.
  k.using(item(['Garden on the Rhine','Garten am Rhein'],['The hedges and beds were laid out again for the garden show of 2011. The gardens along the river go back to Queen Augusta.','Die Hecken und Beete am Schloss entstanden neu zur Bundesgartenschau 2011. Die Anlagen am Strom gehen auf Königin Augusta zurück.']),()=>{
    const hedge=(pts,h=.7,w=.55,ink=HEDGE)=>loose(ink,LEAVES,()=>{for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]].map(v=>{const [x,z]=at(...v);return [x,ground(x,z)+h*.42,z]});k.beam(a,b,w,h)}})
    for(const s of [1,-1]){
      const q=(a,b)=>[a,s*b];hedge([q(38,24),q(38,80)],1,1.1);hedge([q(41,27),q(56,27),q(56,51),q(41,51),q(41,27)]);hedge([q(41,54),q(56,54),q(56,78),q(41,78),q(41,54)])
      for(const b of [27,54])for(const e of [0,1]){hedge(line(0,1,11).map(t=>q(41+15*(e?1-t:t),b+24*(1-Math.pow(t,2.2)))),.6,.45);for(let i=0;i<34;i++){const a=43+(i*.618%1)*11,c=b+2+(i*.377%1)*20,[x,z]=at(...q(a,c)),y=ground(x,z);loose(['#a8323c','#5f7b3c','#7a8f4a','#c9a24a','#8c6a94'][(i+e)%5],LEAVES,()=>k.cone(x,z,.6,.1,y,y+.55+(i%3)*.15,5))}}
      // Wall that holds the upper terrace.
      const w=[q(33.6,22),q(33.6,83)].map(v=>at(...v)),f=s>0?F(w[1],w[0]):F(w[0],w[1]);k.using({ink:'#a49c8d',kind:RUBBLE},()=>block(f,0,f.long,-4,-.55,.3,-.6));hedge([q(32.6,24),q(32.6,82)],.9,.9)
      for(const b of [7,11.5])hedge([q(38,b),q(58,b)],.6,.8)
    }
    const c=at(57,0),y=ground(...c);loose('#6b8047',LEAVES,()=>k.lid(line(0,1,20).map(t=>{const a=t*6.2832*.95;return at(50+Math.cos(a)*11,Math.sin(a)*5)}),ground(...at(50,0))+.1));k.using({ink:'#9d8c7c',kind:PLASTER,loose:true},()=>k.solid(arc(...c,3.4,0,360,24),y-.5,y+.55));loose('#64828a',GLASS,()=>k.lid(arc(...c,3,0,360,24),y+.6));loose('#8f8073',PLAIN,()=>{k.cone(...c,.6,.4,y,y+1.6,10);k.cone(...c,.4,1.2,y+1.6,y+2,12)});loose('#e6eef0',PLAIN,()=>k.cone(...c,.12,.03,y+2,y+4,6))
    // Seat steps on the bank.
    for(let i=0;i<7;i++){const f=G([108+i*1.7,48],[108+i*1.7,-48]);loose('#c5c0b6',PLAIN,()=>block(f,0,f.long,-12,-5.8-i*.55,1.7,0))}
  })
  // The two groves of old plane trees.
  for(const s of [1,-1])for(const [i,[a,b]] of [[-24,66],[-33,60],[-34,74],[-44,66],[-45,79],[-55,71],[-56,82],[-66,64],[-67,77],[-77,70],[-78,82],[-87,76]].entries()){const [x,z]=at(a+(i%3)*s,s*b);p.tree(x,z,{h:21+(i*7+s*3)%6,kind:'round',ink:['#5f7a3c','#6b8443','#557036'][i%3]})}
  // Tubs with small trees along the drive, lamps, people.
  for(const a of line(-24,-200,16))for(const b of [-5.6,5.6]){const [x,z]=at(a,b);loose('#b9b4ab',PLAIN,()=>k.box({x,z,ux:1,uz:0,turn:90},1.1,1.1,ground(x,z),ground(x,z)+.9));p.tree(x,z,{y:ground(x,z)+.5,h:3.6,kind:'round',ink:'#5b7a40'})}
  for(const [a,b,t,c] of [[-14,3,90,'#4f6a86'],[-15,4.2,100,'#8a5a4a'],[-22,-16,300,'#7a5f86'],[-46,1,80,'#4f6a5a'],[-60,-2,260,'#8a6a4a'],[36,6,120,'#5a5f7a'],[37,4.8,300,'#a05a4a'],[-10,-30,20,'#4a4f58'],[-90,2,90,'#77524a']])p.person(...at(a,b),t,{coat:c})
}
// Lawns with straight walks between them, as in photographs from the air: the picture of the survey shows a building site.
const PARK=[[[-20,-57],[1,-57],[1,57],[-20,57]],[[-250,-4.6],[-20,-4.6],[-20,4.6],[-250,4.6]],[[-55.5,-60],[-50.5,-60],[-50.5,60],[-55.5,60]],[[-134.5,-79],[-129.5,-79],[-129.5,79],[-134.5,79]],[[-250,-61],[-20,-61],[-20,-57],[-250,-57]],[[-250,57],[-20,57],[-20,61],[-250,61]],[[23,-84],[33,-84],[33,84],[23,84]],[[30,-6],[62,-6],[62,-2.5],[30,-2.5]],[[30,2.5],[62,2.5],[62,6],[30,6]],[[33,14],[66,14],[66,24],[33,24]],[[33,-24],[66,-24],[66,-14],[33,-14]]]
export const castle=inValley(town,{river:-9.9},{
  id:'koblenzschloss',name:['Electoral Palace, Koblenz','Kurfürstliches Schloss, Koblenz'],place:['Koblenz, Germany','Koblenz, Deutschland'],spot:[7.60226,50.35557],zero:71.5,survey:230,office:'rp',park:60,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e6e2d8',PLASTER],trim:'#a79c8c',roof:['#585b61',SLATE],finial:0,loose:true,without:[[-195,30],[-150,-60],[-125,-135],[-60,-172],[10,-160],[36,-120],[45,20],[-12,100],[-90,135],[-165,110]]},
  clear:(x,z)=>{const [a,b]=back(x,z),q=Math.abs(b),r=Math.hypot(a-RING[0],q-RING[1]);return a>-8&&a<66&&q<84||a>-250&&a<0&&q<7||a>-95&&a<0&&q<86||q>78&&q<95&&a>-128&&a<8||q>84&&r<58||a>90&&a<121&&q<52},
  mini:{view:[[0,8,0],284,26,430],foot:-1},table:[-45,0,122,284],
  more(k,ground,p,data){
    data.around.areas=data.around.areas.filter(([kind,[r]])=>{const [a,b]=back(...r[0]);return kind===2||kind>9||!(a>-130&&a<72&&Math.abs(b)<146)})
    const paved=data.around.paved;for(let j=0;j<1000;j++)for(let i=0;i<1000;i++){const [a,b]=back((i+.5)/2-250,(j+.5)/2-250);if(a>-250&&a<66&&Math.abs(b)<79||Math.abs(b)>78&&Math.hypot(a-RING[0],Math.abs(b)-RING[1])<42)paved[j*1000+i]=0}
    for(const r of PARK)pave(data,r.map(v=>at(...v)));for(const s of [1,-1])pave(data,line(0,Math.PI,24).map(t=>at(RING[0]+Math.cos(t)*41.5,s*(RING[1]-3+Math.sin(t)*41.5))))
    k.using({ink:WHITE,kind:PLASTER},()=>draw(k,ground,p))
  },
  about:['Outlines and heights of walls and roofs come from the official survey of today. Fronts, columns, relief, windows and dormers are drawn by hand after photographs from the park, the garden, the river and the air, to about half a metre. Both halves are drawn alike. The number of windows of the curved wings and the beds of the garden are estimated. The rooms are not shown.','Umrisse und Höhen von Mauern und Dächern stammen aus der amtlichen Vermessung von heute. Fronten, Säulen, Relief, Fenster und Gauben sind von Hand nach Fotografien aus dem Park, dem Garten, vom Fluss und aus der Luft gezeichnet, auf etwa einen halben Meter genau. Beide Hälften sind gleich gezeichnet. Die Zahl der Fenster in den Rundflügeln und die Beete des Gartens sind geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The palace after its rebuilding from 1950 and the renewal of its gardens for 2011.','Das Schloss nach dem Wiederaufbau ab 1950 und der Erneuerung seiner Gärten für 2011.']]],
  home:[[4,8,2],300,16,190],
  sights:[[['From the park','Vom Schlosspark'],[-10,9,-3],284,4,105],[['Portico','Säulenhalle'],[-14,10,-4],262,5,42],[['From the Rhine','Vom Rhein'],[14,6,4],104,9,150,null,[128,38]],[['Relief of Rhine and Moselle','Relief von Rhein und Mosel'],[18,16,4],104,2,34,null,[128,38]],[['Curved wing','Rundflügel'],[-55,5,-105],200,26,95],[['From above','Von oben'],[-40,0,-10],284,46,330]],
  story:[
    ['Clemens Wenceslaus of Saxony, the last elector of Trier, wanted a modern residence instead of the damp palace below Ehrenbreitstein. Pierre Michel d’Ixnard began it in 1777. When his plans were judged too heavy and too dear, Antoine-François Peyre the Younger of Paris made them simpler from 1779.','Clemens Wenzeslaus von Sachsen, der letzte Kurfürst von Trier, wünschte eine moderne Residenz statt des Schlosses unter dem Ehrenbreitstein. Pierre Michel d’Ixnard begann sie 1777. Als seine Pläne auf Kritik stießen, vereinfachte sie ab 1779 Antoine-François Peyre der Jüngere aus Paris.'],
    ['The elector moved in on 23 November 1786. He had only a few years there: on 7 October 1794 he fled from the armies of the French Revolution, who made the palace a military hospital.','Am 23. November 1786 zog der Kurfürst ein. Ihm blieben nur wenige Jahre: Am 7. Oktober 1794 floh er vor den Truppen der Französischen Revolution, die aus dem Schloss ein Lazarett machten.'],
    ['Under Prussia it was first a barracks. From 1850 to 1858 Prince William, later German Emperor, lived here with Augusta, who had the gardens along the Rhine laid out.','Unter Preußen war es zuerst Kaserne. Von 1850 bis 1858 wohnte hier Prinz Wilhelm, der spätere Kaiser, mit Augusta, die die Rheinanlagen schaffen ließ.'],
    ['Bombs left only the outer walls in 1944. The palace was rebuilt in 1950 and 1951, and federal offices use it today.','1944 ließen Bomben nur die Außenmauern stehen. 1950 und 1951 wurde das Schloss wieder aufgebaut, heute nutzen es Bundesbehörden.']],
  sources:[['Regionalgeschichte.net: Kurfürstliches Schloss, Koblenz','https://www.regionalgeschichte.net/mittelrhein/koblenz/kulturdenkmaeler/schloss.html'],['Reinhard Kallenbach: Das Schloss','https://reinhard-kallenbach.de/featured_item/das-schloss/']]
})
