import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {arc,area,ASHLAR,BRICK,DARK,EARTH,GLASS,grow,PAVING,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is the terrace west of the towers, 437 m above the sea.
const STONE='#cfc4ae',GREY='#c2baa8',TAN='#d1c09a',PINK='#cbb7a0',TRIM='#dbcfb4',SLATES='#6c757e',GRASS='#7d8f50',OAK='#7a624a',PALE='#d9d2c2'
const BARE=[[[-46,-60],[30,-64],[48,-26],[46,32],[28,66],[-6,66],[-22,58],[-46,14]],[[-20,-78],[-2,-78],[-2,-68],[-20,-68]]]
// Walls from outside with the clock: [x, z, top, walk, ground outside, ground inside].
const TERRACE=[[-13,41,-1,-1.6,-12,-1.8],[-17,24,-1.6,-2.2,-13,-2.6],[-20,17.5,-2.2,-2.8,-14,-3.2],[-27,15,-2.4,-3,-15,-3.6],[-31.5,11.5,-2.4,-3,-15,-3.6],[-37,3,-1.4,-2,-15,-2.6],[-40.6,-11,-.2,-.8,-13,-1.2],[-35,-15.8,1.4,.8,-10,.4],[-25,-23.4,3.4,2.8,-8,2.4],[-20.6,-30,4.2,3.6,-6,3],[-19.6,-38,-.6,-1.2,-11,-1.8],[-17.4,-49,-1.8,-2.4,-13,-2.8],[-14,-54,-1.8,-2.4,-13,-2.8],[-8,-55.6,-1.8,-2.4,-13,-2.8],[0,-54.4,-1.8,-2.4,-15,-2.8],[8,-51.6,-1.4,-2,-17,-2.6],[15,-51.4,-.4,-1,-17,-2]]
const EAST=[[27.6,-52,-6,-7.6,-16,-7.6],[31.4,-43,-8,-9.6,-20,-9.8],[33.4,-36.6,-9.4,-10.6,-28,-10.8],[36,-36,-9.6,-10.8,-28,-11],[44,-25.4,-9.8,-11,-30,-11.2],[43,-21.6,-9.8,-11,-30,-11.2],[38.6,-19,-8.6,-9.8,-26,-10],[39.6,-10,-6.6,-7.8,-26,-8],[41.4,-7,-6,-7.2,-26,-7.4],[42.6,2.6,-4,-5.2,-24,-5.4],[39,6,-2.8,-4,-22,-4.4],[36,18,-2,-3.4,-22,-3.8],[30.4,27.4,-3,-4.4,-24,-5]]
// Roofs of slate: the palace, the abbey, the market halls and some houses.
const SLATED=[[0,-100,32],[163,-133,36],[155,-106,16],[183,175,18],[-97,-143,16],[-86,190,12]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r,outer=ring=>facesOf(area(ring)>0?[...ring].reverse():ring)
const NORTH=[[-13.6,-27.2],[-6.2,-18.5],[-12.4,-13.4],[-19.7,-22.1]],MIDDLE=[[8.6,2.4],[12.2,14.2],[1.8,17.4],[-1.8,5.6]],ROUND=[7.45,40.2,6.1]
const COURT=[[-25.4,-15],[-19.7,-22],[-6.3,-18.6],[-3.6,-20.6],[9,2.4],[13,15],[17.4,26],[14,33],[3,34],[.4,25],[-6.4,11],[-17.6,-4.6]],SOUTH=[[-4.6,52.6],[1.4,46.4],[14,44.4],[21.6,46.4],[24.8,51],[23.6,57],[14,61],[3,60.4]]

function more(k,ground,p,data){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5f676c'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:'#7f8a92'}),t=tools(k,m,o)
  walls(k,m,o,t);north(k,m,o,t);middle(k,m,o,t);south(k,m,o,t);gate(k,m,o,t);terrace(k,m,o,t,p);houses(k,ground,data)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** A piece of wall with merlons. pts as in OUTER; low: ink and kind of its older foot up to 3 m under the walk. */
  function rampart(pts,{thick=2,low,merlon=2.1,gap=.75,slits=0,holes=1.7,crown=true,ink=STONE,deep=1.5,inner=true}={}){
    const fs=pts.slice(1).map((b,i)=>face(b.slice(0,2),pts[i].slice(0,2))),n=pts.map((_,i)=>{const a=(fs[i-1]||fs[i]).n,b=(fs[i]||fs[i-1]).n,q=Math.max(.4,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]}),P=(i,off,y)=>[pts[i][0]+n[i][0]*off,y,pts[i][1]+n[i][1]*off]
    const top=i=>crown?Math.max(pts[i][2],pts[i][3]+1.8):pts[i][2],breast=i=>crown?top(i)-.95:pts[i][2],walk=i=>crown?pts[i][3]:pts[i][2]
    fs.forEach((f,i)=>{
      const j=i+1,L=f.long,foot=q=>pts[q][4]-deep,mid=q=>Math.max(foot(q)+1,walk(q)-3)
      k.using({ink:low?low[0]:ink,kind:low?low[1]:RUBBLE},()=>k.quad(P(j,.35,foot(j)),P(i,.35,foot(i)),P(i,0,mid(i)),P(j,0,mid(j))))
      k.using({ink,kind:ASHLAR},()=>k.quad(P(j,0,mid(j)),P(i,0,mid(i)),P(i,0,breast(i)),P(j,0,breast(j))))
      if(inner)k.using({ink,kind:RUBBLE},()=>k.quad(P(i,-thick,Math.min(pts[i][5],pts[i][4])-deep),P(j,-thick,Math.min(pts[j][5],pts[j][4])-deep),P(j,-thick,walk(j)),P(i,-thick,walk(i))))
      k.using({ink:'#b9ae96',kind:PAVING},()=>k.quad(P(j,crown?-.5:0,walk(j)),P(i,crown?-.5:0,walk(i)),P(i,-thick,walk(i)),P(j,-thick,walk(j))))
      if(!crown)return
      k.quad(P(i,-.5,walk(i)),P(j,-.5,walk(j)),P(j,-.5,breast(j)),P(i,-.5,breast(i)));loose('#b3a78d',PLAIN,()=>k.quad(P(j,0,breast(j)),P(i,0,breast(i)),P(i,-.5,breast(i)),P(j,-.5,breast(j))))
      const y=(g,u)=>g(j)+(g(i)-g(j))*u/L,c=Math.max(1,Math.round((L+gap)/(merlon+gap))),e=(L+gap)/c,q=(u,v,s)=>{const [x,z]=f.at(u,s);return [x,v,z]}
      for(let s=0;s<c;s++){
        const a=s*e,b=a+e-gap,lo=Math.min(y(breast,a),y(breast,b))-.03,hi=y(top,(a+b)/2)
        k.quad(q(a,lo,0),q(b,lo,0),q(b,hi,0),q(a,hi,0));k.quad(q(b,lo,-.5),q(a,lo,-.5),q(a,hi,-.5),q(b,hi,-.5));k.quad(q(a,lo,-.5),q(a,lo,0),q(a,hi,0),q(a,hi,-.5));k.quad(q(b,lo,0),q(b,lo,-.5),q(b,hi,-.5),q(b,hi,0))
        loose('#a89d84',PLAIN,()=>k.quad(q(a,hi,0),q(b,hi,0),q(b,hi,-.5),q(a,hi,-.5)))
        if(s%2===0)dark(f,(a+b)/2,hi-1.75,.11,1.45)
      }
      if(holes)for(let u=holes/2;u<L-.2;u+=holes)dark(f,u,y(breast,u)-1.05,.2,.2)
      if(slits)for(let u=slits*.6;u<L-1;u+=slits)dark(f,u,y(walk,u)-3.9,.12,1.4)
    })
  }
  const dark=(f,u,y,w,h,ink='#2f2923')=>loose(ink,DARK,()=>{const a=f.at(u-w/2,.025),b=f.at(u+w/2,.025);k.quad(at(a,y),at(b,y),at(b,y+h),at(a,y+h))})
  /** A roof over any ring that rises to a short ridge a b, with a wider foot. */
  function tent(ring,y,a,b,top,{ink=SLATES,kind=SLATE,over=.4,knee=.16,squeeze=.78,posts=true,lead='#9a9c98'}={}){
    const R=pos(grow(pos(ring),over)),L=(b[0]-a[0])**2+(b[1]-a[1])**2,peak=([x,z])=>{const t=L<.01?0:Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/L));return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
    const low=y-over*.35,mid=y+(top-y)*knee,A=R.map(p=>at(p,low)),B=R.map(p=>{const q=peak(p);return at([q[0]+(p[0]-q[0])*squeeze,q[1]+(p[1]-q[1])*squeeze],mid)}),C=R.map(p=>at(peak(p),top)),n=R.length
    const unit=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)},normal=(q,r,s)=>{const u=r.map((c,i)=>c-q[i]),v=s.map((c,i)=>c-q[i]);return unit([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]])}
    const N=[[A,B],[B,C]].map(([q,r])=>R.map((_,i)=>normal(q[(i+1)%n],q[i],r[i]))),soft=(l,i,w)=>{const s=N[l][i],q=N[l][w?(i+1)%n:(i+n-1)%n],e=s[0]*q[0]+s[1]*q[1]+s[2]*q[2];return e>.8?unit(s.map((c,d)=>c+q[d])):s}
    let far=0
    k.using({ink,kind},()=>{for(let i=0;i<n;i++){const j=(i+1)%n,w=Math.hypot(R[j][0]-R[i][0],R[j][1]-R[i][1]),s=Math.hypot(...A[i].map((c,d)=>c-B[i][d])),h=s+Math.hypot(...B[i].map((c,d)=>c-C[i][d])),u=[-far-w,-far]
      k.quad(A[j],A[i],B[i],B[j],[[u[0],0],[u[1],0],[u[1],s],[u[0],s]],[soft(0,i,1),soft(0,i,0),soft(0,i,0),soft(0,i,1)])
      const same=Math.hypot(C[i][0]-C[j][0],C[i][2]-C[j][2])<.02;same?k.tri(B[j],B[i],C[i],[[u[0],s],[u[1],s],[(u[0]+u[1])/2,h]],[soft(1,i,1),soft(1,i,0),soft(1,i,0)]):k.quad(B[j],B[i],C[i],C[j],[[u[0],s],[u[1],s],[u[1],h],[u[0],h]],[soft(1,i,1),soft(1,i,0),soft(1,i,0),soft(1,i,1)]);far+=w}
      k.lid(R,low,[],true)})
    if(posts)loose(lead,PLAIN,()=>{for(const q of L<.01?[a]:[a,b]){k.cone(q[0],q[1],.24,.1,top-.35,top+.35,7);k.cone(q[0],q[1],.07,.03,top+.3,top+1.7,5)}if(L>=.01)k.beam(at(a,top+.03),at(b,top+.03),.22,.18)})
  }
  /** A house of stone: ring, foot, eaves, and a roof between the ridge ends, `r` between corners 3 and 0. */
  function hall(ring,y0,y1,r,s,top,{wins=[],roof=SLATES,kind=TILES,ink=STONE,over=.4,gables=[0,0],ridge=roof,wall=ASHLAR}={}){
    k.using({ink,kind:wall},()=>k.solid(ring,y0,y1,{openings:wins}));if(r)o.hip(ring,r,s,y1,top,{ink:roof,kind,over,gables,ridge})
    if(r)k.using({ink,kind:wall},()=>[[0,3,0,r],[1,1,2,s]].forEach(([i,a,b,e])=>{if(gables[i]){const A=at(ring[a],y1-.1),B=at(ring[b],y1-.1),C=at(e,top-.1);k.tri(A,B,C,[[0,0],[5,0],[2,5]]);k.tri(B,A,C,[[5,0],[0,0],[2,5]])}}))
  }
  /** A crown that stands out on corbels, with merlons. */
  const crown=(ring,y,{out=.65,ink=TAN,merlon=1.3,gap=.75,breast=.75,high=.95,every=.85}={})=>{const R=pos(grow(ring,out));k.using({ink,kind:ASHLAR},()=>{k.using({ink:'#a99a7c',kind:PLAIN},()=>k.corbels(ring,y-1.75,{out,high:1.75,wide:.4,every}));loose('#3a332b',DARK,()=>k.band(ring,0,k.lengthOf(ring),-.02,.02,y-1.35,y-.02));k.solid(R,y-.02,y+.28,{top:['#a9a08a',PAVING]});k.parapet(R,y+.26,{thick:.42,breast,high,merlon,gap,loops:false})});return R}
  /** A window with a cross and a heavy grate before it. */
  const barred=(f,u,y,w,h)=>{const open=o.cross(f,u,y,w,h,{n:2,cross:[.6],panes:0,rim:.16});loose('#45403a',PLAIN,()=>{for(let i=0;i<=5;i++){const a=u-w/2+w*i/5;k.beam(at(f.at(a,.22),y-.05),at(f.at(a,.22),y+h+.05),.05)}for(let i=0;i<=6;i++){const b=y+h*i/6;k.beam(at(f.at(u-w/2-.05,.22),b),at(f.at(u+w/2+.05,.22),b),.05)}});return open}
  return {rampart,dark,tent,hall,crown,barred}
}

function walls(k,m,o,{rampart,dark}){
  const {loose}=m
  k.using(story(['Lower walls','Untere Mauern'],['The walls stand on the edge of a rock about 60 metres above the town. The west wall was repaired in 2018 and 2019.','Die Mauern stehen am Rand eines Felsens, etwa 60 Meter über der Stadt. Die Westmauer wurde 2018 und 2019 instand gesetzt.']),()=>{
    rampart(TERRACE,{thick:.9,crown:false,ink:STONE,low:[GREY,RUBBLE],deep:4});rampart(EAST,{thick:.8,crown:false,ink:GREY,low:[GREY,RUBBLE],deep:4})
    // Iron crosses that hold the west wall
    const f=face([-37,3],[-40.6,-11]);loose('#4a443c',PLAIN,()=>{for(const [u,y] of [[3,-5],[6,-4.4],[9,-4.6],[12,-4.2]])for(const s of [-1,1])k.beam(at(f.at(u-.4*s,.12),y-.4),at(f.at(u+.4*s,.12),y+.4),.12)})
  })
  k.using(story(['Upper court','Oberer Hof'],['Between the two square towers lies a raised court over a large vaulted cistern. A building once joined the towers here.','Zwischen den beiden viereckigen Türmen liegt ein erhöhter Hof über einer großen gewölbten Zisterne. Hier verband einst ein Bau die Türme.']),()=>{
    // The high ground of the towers, held by walls on both sides
    k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(pos(COURT),-9,8.2,{top:['#b8ad97',PAVING]});k.solid(pos([[-25.4,-15],[-19.7,-22],[-12.4,-13.4],[-17.8,-5]]),-2,12.8,{top:['#a88f72',PAVING]});k.solid(pos([[-13,-13.6],[-6.6,-18.4],[7.6,2.2],[-2.4,6]]),-2,14,{top:['#b8b2a4',PAVING]})})
    const w=face([-13,-13.6],[-2.4,6]);for(const u of [4,8,12,16])dark(w,u,10.4,.7,1.2)
    const line=(a,b,t,own)=>rampart([[...a,t+1.9,t,t-4,t],[...b,t+1.9,t,t-4,t]],{thick:.55,merlon:1.05,gap:.75,holes:0,ink:STONE,...own});line([-2,5.4],[-12.8,-13.8],14);line([-6.4,-18.4],[7.4,2],14,{merlon:1})
    // The wall below on the west side, with small openings, and the broken one beside the round tower
    rampart([[-6.4,11,11,9.6,-1,8],[-17.6,-4.6,10,8.8,0,8]],{thick:.7,crown:false,ink:STONE,low:[GREY,RUBBLE]});rampart([[1.6,33.4,11.6,9.6,-1,8],[.4,25,11,9.4,-1,8],[-6.4,11,11,9.6,-1,8]],{thick:.7,crown:false,ink:GREY,low:[GREY,RUBBLE]})
    const g=face([-17.6,-4.6],[-6.4,11]);for(const [u,y] of [[4,6],[9,6.4],[13,5.6]])dark(g,u,y,.6,1)
    rampart([[-4,-20.4,10.2,8.4,2,8],[9.6,2.6,10.2,8.4,2,8],[17.4,26,10,8.2,-2,8],[14.4,33,10,8.2,-3,8]].map(([x,z,,...q])=>[x,z,9,...q]),{thick:.6,crown:false,ink:STONE,low:[GREY,RUBBLE]})
    // The next terrace to the east
    rampart([[-1,-31,5.6,5,-1,4.6],[7,-20,5.6,5,-2,4.6],[16.6,-1,5.4,4.8,-2,4.4],[19.6,12,4.6,4,-3,3.6],[21.4,27,4,3.4,-8,3]],{thick:.7,crown:false,ink:GREY,low:[GREY,RUBBLE]})
    // Steps up at the northern end, with a small slated roof
    k.using({ink:'#bdb39e',kind:PAVING},()=>k.stairs([-26.5,-8.6,3.6],[-25.4,-14.6,8.6],2.6,{solidTo:-1}));o.hip([[-28.6,-12.4],[-24.8,-14.8],[-22.6,-11.2],[-26.4,-8.8]],[-26.7,-13.6],[-24.5,-10],8.8,10.6,{over:.2,gables:[1,1],ink:'#77746c'})
    k.solid(pos([[-28.4,-12.2],[-24.8,-14.6],[-22.8,-11.4],[-26.4,-9]]),-1,8.8)
  })
}

function north(k,m,o,{crown,tent,dark}){
  const {loose,block}=m
  k.using(story(['North tower','Nordturm'],['A square tower with a roof of slate and a small lantern for a bell. Together with the middle tower it is the older part of the castle; the two stand on the seals of the counts from the late 12th century. Later it held the dungeon of the prison.','Ein viereckiger Turm mit Schieferdach und kleiner Glockenlaterne. Mit dem mittleren Turm ist er der ältere Teil der Burg; beide erscheinen im späten 12. Jahrhundert auf den Siegeln der Grafen. Später lag hier der Kerker des Gefängnisses.']),()=>{
    const f=outer(NORTH),w=f.find(q=>q.n[0]<0&&q.n[1]>0),n=f.find(q=>q.n[0]<0&&q.n[1]<0),e=f.find(q=>q.n[0]>0&&q.n[1]<0),s=f.find(q=>q.n[0]>0&&q.n[1]>0)
    const open=[...o.cross(w,4.6,22,.95,1.9,{n:1,panes:3,rim:.14}),...o.cross(w,4.6,18,.95,1.7,{n:1,panes:3,rim:.14}),...[21.6,17.8,13.4].flatMap(y=>o.cross(e,5.2,y,.75,1.1,{n:1,cross:[],panes:2,rim:.13})),[e.at(8),8.4,'round',.8,1.7,.5,'dark'],...o.cross(n,3.6,19.5,1,1.7,{n:1,panes:3,rim:.14}),[n.at(4),12,'slit',.2,1.4,.5],[s.at(4),20,'slit',.25,1.4,.5],[s.at(3),14.1,'round',1.1,2.3,.5,'door'],[e.at(3),10,'slit',.2,1.4,.5]]
    k.using({ink:PINK,kind:RUBBLE},()=>k.solid(pos(NORTH),-8,25.4,{openings:open}));k.using({ink:'#bfa58f',kind:BRICK},()=>{for(const y of [13.4,15.2,17,19.6,21.4,23.2])loose('#bd9c86',PLAIN,()=>k.band(pos(NORTH),0,k.lengthOf(pos(NORTH)),-.05,.02,y,y+.13))});for(const q of f)for(const u of [.02,q.long-.02])m.quoins(q,u,9,25,{ink:TRIM,w:.7,h:.5,out:.03})
    const R=crown(pos(NORTH),25.6,{ink:TAN,breast:.7,high:.95});k.using({ink:'#3a332b',kind:DARK},()=>k.solid(pos(grow(NORTH,.12)),25.8,27.5))
    // The roof swings out at its foot and ends in a short ridge under the lantern
    const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],a=mid(NORTH[3],NORTH[0],.5),b=mid(NORTH[1],NORTH[2],.5),c=mid(a,b,.5);tent(R,27.6,mid(a,b,.36),mid(a,b,.64),35.2,{over:.3,knee:.26,squeeze:.66,posts:false})
    const [x,z]=mid(a,b,.62);loose('#6f7a83',PLAIN,()=>{k.cone(x,z,.95,.85,34.7,35.9,8);k.cone(x,z,.98,.98,38,38.2,8);k.cone(x,z,1.05,.5,38.2,39,8);k.cone(x,z,.5,.06,39,41.2,8);k.cone(x,z,.05,.03,41.1,42.6,5);for(let i=0;i<8;i++){const g=i*.7854+.39,q=[x+Math.sin(g)*.8,z-Math.cos(g)*.8];k.beam(at(q,35.8),at(q,38.1),.13)}});loose('#6b5f4c',PLAIN,()=>k.cone(x,z,.42,.2,36.5,37.3,10))
    void dark;void block;void a;void b
  })
}

function middle(k,m,o,{crown,tent,barred}){
  k.using(story(['Middle tower','Mittlerer Turm'],['Perhaps the oldest of the three towers; one official description puts it in the 10th century. A pointed roof covers the head of its stair.','Vielleicht der älteste der drei Türme; eine amtliche Beschreibung setzt ihn ins 10. Jahrhundert. Ein spitzes Dach deckt den Kopf seiner Treppe.']),()=>{
    const f=outer(MIDDLE),w=f.find(q=>q.n[0]<-.8),s=f.find(q=>q.n[1]>.8),e=f.find(q=>q.n[0]>.8),n=f.find(q=>q.n[1]<-.8)
    const open=[[w.at(5.6),23.4,'rect',.45,.6,.5,'dark'],[w.at(7.4),20.8,'round',.6,1.4,.5,'dark'],[w.at(8.6),15,'slit',.2,1,.5],...o.cross(s,5.6,21.8,1.5,2.1,{panes:3,rim:.2}),...o.cross(s,5.8,14.2,1,2,{n:1,cross:[],panes:3,rim:.18}),...o.cross(s,5.9,9.2,1,2,{n:1,cross:[],panes:3,rim:.18}),[s.at(7.8),22.4,'slit',.2,.6,.4],[s.at(7.8),15.2,'slit',.25,.8,.4],[s.at(8.2),10.8,'rect',.4,.4,.4,'dark'],...barred(e,4.4,21.8,1.7,2),[n.at(6),22,'slit',.2,1.2,.5],[n.at(4.6),14.1,'point',1.1,2.4,.6,'door']]
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(pos(MIDDLE),-3,28.8,{openings:open}));for(const q of f)for(const u of [.02,q.long-.02])m.quoins(q,u,8.4,28.4,{ink:TRIM,w:.75,h:.5,out:.03});crown(pos(MIDDLE),29,{ink:TAN})
    k.using({ink:'#b58a78',kind:PLAIN,loose:true},()=>{for(let i=0;i<7;i++){const b=face(n.at(6.4),n.at(9.6));k.quad(at(b.at(0,.03),15.6+i*.62),at(b.at(3.2,.03),15.6+i*.62),at(b.at(3.2,.03),15.8+i*.62),at(b.at(0,.03),15.8+i*.62))}for(const [u,y] of [[4.6,23],[9,23],[5,20]]){const b=n.part(u-.7,u+.7);for(let i=0;i<8;i++)k.quad(at(b.at(0,.03),y+i*.3),at(b.at(1.4,.03),y+i*.3),at(b.at(1.4,.03),y+.12+i*.3),at(b.at(0,.03),y+.12+i*.3))}})
    // The stair in the north-east corner stands out a little from bottom to top
    const g=face(n.at(-.45,.04),n.at(2.6,.04)),R=pos([g.at(0),g.at(3.05),g.at(3.05,-3.4),g.at(0,-3.4)]),h=face(R[0],R[1]);void h;k.using({ink:STONE,kind:RUBBLE},()=>k.solid(R,-3,33.4,{openings:[[g.at(1.5),18.6,'point',.75,1.7,.4,'dark'],...[12,17,22,27].map(y=>[g.at(0,-1.7),y,'slit',.2,1,.4])]}));for(const q of outer(R))for(const u of [.02,q.long-.02])m.quoins(q,u,9,33,{ink:TRIM,w:.7,h:.5,out:.03})
    const c=g.at(1.52,-1.7);k.using({ink:TRIM,kind:PLAIN,loose:true},()=>k.band(R,0,k.lengthOf(R),-.05,.18,33.1,33.4));tent(R,33.4,c,c,37.4,{over:.25,knee:.2})
  })
}

function south(k,m,o,{crown,barred,dark}){
  const {loose}=m,[x,z,r]=ROUND
  k.using(story(['Round tower','Rundturm'],['Tall and smooth, from the 15th century according to the museum of the castle. Its walls of dressed stone hold four vaulted rooms above each other, each with a large window with a stone cross. The grates date from the time when it was a prison.','Hoch und glatt, nach Angabe des Burgmuseums aus dem 15. Jahrhundert. Seine Mauern aus behauenem Stein umschließen vier gewölbte Räume übereinander, jeder mit einem großen Kreuzfenster. Die Gitter stammen aus der Zeit als Gefängnis.']),()=>{
    const flats=[[150,2.4],[215,2.4],[285,1.6],[250,1.4]],ring=pos(drum(x,z,r,flats,44)),F=b=>{const w=flats.find(q=>q[0]===b)[1];return [side(x,z,r*Math.cos(Math.asin(w/2/r)),b,w),w/2]},open=[]
    for(const y of [27,21,6.2])open.push(...barred(...F(150),y,1.7,2));open.push(...barred(...F(215),16.6,1.7,2))
    for(const [b,y,w,h] of [[285,8.6,.7,.9],[285,18,.16,1.3],[250,6.4,.16,1.2]]){const [f,u]=F(b);open.push([f.at(u),y,w<.2?'slit':'rect',w,h,.5,'dark'])}
    k.using({ink:TAN},()=>k.solid(ring,3,30.8,{openings:open,centre:[x,z]}));k.using({ink:'#c2ad83',kind:ASHLAR},()=>k.solid(round(x,z,r,44),-14,3.05,{out:.5}));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.16,r+.02,2.9,3.3,40))
    const R=pos(round(x,z,r,44));crown(R,31,{ink:TAN,merlon:1.5,gap:.8,breast:.8,every:.9});loose('#8a7f6a',PLAIN,()=>{k.cone(x,z,.06,.04,31.2,38,6)});loose('#c99a3f',PLAIN,()=>{const q=(a,b,y)=>[x+a,y+b,z-a*.5];k.quad(q(0,0,36.2),q(1.7,.1,36.1),q(1.7,1.2,36.1),q(0,1.2,36.2));k.quad(q(0,1.2,36.2),q(1.7,1.2,36.1),q(1.7,.1,36.1),q(0,0,36.2))});loose('#a4453c',PLAIN,()=>{for(const b of [.25,.7])for(const s of [1,-1]){const q=(a,c)=>[x+a+.02*s,36.15+c,z-a*.5+.03*s],Q=[q(0,b),q(1.7,b),q(1.7,b+.2),q(0,b+.2)];s>0?k.quad(...Q):k.quad(...Q.reverse())}})
    // The head of the stair
    k.using({ink:TAN},()=>k.solid(round(x-1.4,z-3.2,1.6,12),31.2,33.8))
    // A leaning wall with an arch below it and a roof of slabs, which carries the way in
    const f=side(x,z,0,232,2.4),T=(u,o_,y)=>at(f.at(u,o_),y);k.using({ink:GREY},()=>{for(const [u,q] of [[0,1],[2.4,0]]){const P=[[5.4,-1],[11.6,-1],[11.6,7.4],[5.4,11]].map(([a,y])=>T(u,a,y));q?(k.polygon(P),k.polygon([...P].reverse())):(k.polygon(P),k.polygon([...P].reverse()))}k.quad(T(0,11.6,-1),T(2.4,11.6,-1),T(2.4,11.6,7.4),T(0,11.6,7.4))});o.up(T(-.25,12,7.3),T(2.65,12,7.3),T(2.65,5.4,11.2),T(-.25,5.4,11.2));k.using({ink:SLATES,kind:SLATE},()=>o.up(T(-.25,12,7.34),T(2.65,12,7.34),T(2.65,5.4,11.24),T(-.25,5.4,11.24)))
    for(const [a,b] of [[f.at(0,11.6),f.at(0,5.4)],[f.at(2.4,5.4),f.at(2.4,11.6)]]){const g=face(b,a),h=face(a,b);for(const q of [g,h])loose('#2f2923',DARK,()=>k.polygon([[-1.2,1.1],[1.2,1.1],...Array.from({length:9},(_,i)=>[Math.cos(i*Math.PI/8)*1.2,2.8+Math.sin(i*Math.PI/8)*1.2])].map(([u,y])=>at(q.at(q.long/2+u,.04),y))))}void dark
  })
}

function gate(k,m,o,{rampart,dark,hall,tent}){
  const {loose,block}=m
  k.using(story(['South bastion','Südbastion'],['A platform on the southern tip of the rock, below the round tower, with merlons towards the valley.','Eine Plattform an der Südspitze des Felsens unter dem Rundturm, mit Zinnen zum Tal hin.']),()=>{
    k.using({ink:GREY,kind:RUBBLE},()=>k.solid(pos(SOUTH),-16,1,{out:.4,top:[GRASS,EARTH]}));const s=[...SOUTH.slice(3),SOUTH[0]].map(([x,z])=>[x,z,3,1,-10,1]);rampart(s,{thick:.7,merlon:1.15,gap:.8,holes:0,ink:PALE,low:[GREY,RUBBLE]})
  })
  k.using(story(['Guard house','Wachhaus'],['Walls of a house without a roof at the south-western corner. Brick and stone show how often it was changed.','Mauern eines Hauses ohne Dach an der Südwestecke. Ziegel und Stein zeigen, wie oft es umgebaut wurde.']),()=>{
    const A=[-4.4,54],B=[-16.8,50.8],C=[-16.8,40.4],D=[-9.6,40.6],E=[-1.6,47];rampart([[...A,3.2,1.2,-12,-2],[...B,3.2,1.2,-13,-2],[...C,2.2,.6,-12,-2]],{thick:1,merlon:1,gap:.7,holes:0,ink:PALE,low:['#c9bda6',RUBBLE]})
    k.using({ink:GREY},()=>{const s=(a,b,y)=>{const f=face(a,b);k.solid(pos([f.at(0),f.at(f.long),f.at(f.long,-.8),f.at(0,-.8)]),-6,y)};s(D,C,.8);s(E,D,.6);s(A,E,2.4)});hall([[-16,41.2],[-9.4,41.2],[-9.4,45.4],[-16,45.4]],-4,-.6,[-16,41.4],[-9.4,41.4],.6,{ink:PALE,over:.1,gables:[1,1],roof:'#77746c'})
    const f=face(B,A);dark(f,7.6,-2.6,1.1,1.7);dark(f,10,-2.4,.3,.6);loose('#b98f78',BRICK,()=>{block(f,1,12,-4.4,-3.4,.04);block(f,3,3.7,-9,-4.4,.05)})
    k.using({ink:'#c3b09b',kind:RUBBLE},()=>{const g=[[-9,52.9],[-3.6,54.4],[-2.6,58],[-7.6,59.4],[-10.6,57.6]];k.solid(pos(g),-14,-6)});k.using({ink:PALE,kind:RUBBLE},()=>{k.solid(pos([[-31,60.6],[-21.6,51],[-20.8,51.8],[-30,61.4]]),-24,-13);k.solid(pos([[-31,60.6],[-24.6,69],[-23.8,68.4],[-30,60.4]]),-26,-14)})
  })
  k.using(story(['Way in','Zugang'],['The path climbs in turns from the courtyard of the governor’s palace, through a gate at the northern tip and along the east side.','Der Weg steigt in Kehren vom Hof des Gouverneurspalasts herauf, durch ein Tor an der Nordspitze und an der Ostseite entlang.']),()=>{
    // The gate bastion with a tiled platform
    const G=[[15,-51.6],[16.4,-56.6],[20,-60],[24.8,-60],[25.4,-55.4],[28.4,-51],[24,-46],[17,-47]];k.using({ink:PALE,kind:RUBBLE},()=>k.solid(pos(G),-26,-7));{const R=pos(G),q=outer(G).filter(e=>e.n[1]<-.3||e.n[0]>.6);k.using({ink:PALE,kind:ASHLAR},()=>{k.corbels(R,-7.5,{out:.3,high:.7,wide:.3,every:.8});k.solid(pos(grow(R,.3)),-6.9,-6.2)});tent(pos(grow(R,.3)),-6.2,[20.6,-54],[21.4,-51.4],-4.9,{ink:'#9c8474',kind:TILES,over:.25,posts:false});for(const e of q)if(e.long>3)for(const u of e.long>4.4?[e.long*.3,e.long*.7]:[e.long/2]){loose('#2f2923',DARK,()=>k.polygon([[-.35,0],[.35,0],[.35,1.1],[0,1.7],[-.35,1.1]].map(([a,b])=>at(e.at(u+a,.05),b-11))));loose(TRIM,PLAIN,()=>block(e,u-.5,u+.5,-11.2,-11,.12))}m.buttress(q[0],1,1,-22,-12,{out:.9,low:1.3,cap:1})}k.using({ink:'#a8745f',kind:BRICK},()=>k.box({x:17.4,z:-51,ux:1,uz:0,turn:90},1.8,1,-7,-3));const f=face([25.4,-55.4],[24.8,-60]);loose(TRIM,PLAIN,()=>m.arch(f,2.3,-15.6,-13.4,1.1,.3,.12));dark(f,2.3,-15.6,2.2,3)
    // Low walls along the turns of the path
    for(const w of [[[-10,-79.4,-33.8],[5,-79.4,-32],[23,-79.4,-28.6],[30,-72.6,-27.6],[34.6,-63.4,-26.4]],[[-5,-74.6,-20.6],[8,-71.4,-22],[20,-68.8,-23.4],[29,-66,-24.6],[32.4,-61,-25.6]],[[-4,-84.6,-37.6],[21,-85.2,-38.4],[24,-82.6,-38.6]]])rampart(w.map(([x,z,y])=>[x,z,y,y-.8,y-9,y-1.2]),{thick:.5,crown:false,ink:PALE,low:[GREY,RUBBLE]})
    for(const w of [[[12,-49,.8],[25.8,-24.4,-3]],[[15.6,-48.6,-1.4],[26.6,-28.6,-4]],[[19,-34,-2.6],[25.4,-22,-3.6],[29.6,-10,-3],[31,4,-2],[27,14,-1.4]],[[30.6,-46,-9],[33,-30,-9.6],[33,-20,-8.4],[36,-6,-6]]])rampart(w.map(([x,z,y])=>[x,z,y+.9,y,y-5,y]),{thick:.5,crown:false,ink:PALE,low:[GREY,RUBBLE]})
    hall([[-15.6,-75.4],[-6,-75.4],[-5.6,-70],[-15.2,-70]],-34,-19.6,null,null,0,{ink:GREY,wall:RUBBLE});k.solid(pos([[31,-10],[35.4,-10.6],[35.8,-4],[31.4,-3.4]]),-10,-2.6,{top:['#b3a888',PAVING]})
  })
}

function terrace(k,m,o,t,p){
  const {loose}=m
  k.using(story(['Trebuchet','Blide'],['A full-size copy of a medieval stone thrower, 16 metres high, built in 2018. The originals hurled stones of 100 kilograms more than 200 metres.','Ein Nachbau in voller Größe einer mittelalterlichen Steinschleuder, 16 Meter hoch, 2018 gebaut. Solche Maschinen warfen 100 Kilogramm schwere Steine über 200 Meter weit.']),()=>loose(OAK,PLAIN,()=>{
    const [x,z]=[-6,-49.4],y=-3,q=(a,b,h)=>[x+a,y+h,z+b];for(const s of [-1.5,1.5]){k.beam(q(-4.5,s,.3),q(4.5,s,.3),.4);k.beam(q(-3,s,.3),q(0,s,7),.35);k.beam(q(3,s,.3),q(0,s,7),.35);k.beam(q(0,s,.3),q(0,s,7),.3);k.beam(q(-1.6,s,3.5),q(1.6,s,3.5),.25)}for(const a of [-4.4,0,4.4])k.beam(q(a,-1.9,.3),q(a,1.9,.3),.35);k.beam(q(0,-1.9,7),q(0,1.9,7),.35);k.beam(q(-2.2,0,4.6),q(6,0,13),.38);k.box({x:x-2.2,z,ux:1,uz:0,turn:90},1.9,1.7,y+2.2,y+4.6)
  }))
  k.using(story(['Old machines','Alte Maschinen'],['Copies of lifting gear and siege engines stand on the terraces, among them a windlass worked by a tread wheel.','Auf den Terrassen stehen Nachbauten von Hebezeug und Belagerungsmaschinen, darunter ein Kran mit Tretrad.']),()=>loose(OAK,PLAIN,()=>{
    for(const [x,z,y] of [[-13.6,28,-1.8],[7.6,21.6,8.2]]){for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.beam([x+a,y,z+b],[x+a*.6,y+3.6,z+b*.6],.2);k.beam([x-1.6,y+3.6,z],[x+1.6,y+3.6,z],.25);for(let i=0;i<12;i++){const g=i*.5236,h=g+.5236;for(const s of [-.5,.5])k.beam([x+Math.cos(g)*1.1,y+1.9+Math.sin(g)*1.1,z+s],[x+Math.cos(h)*1.1,y+1.9+Math.sin(h)*1.1,z+s],.12)}k.beam([x-1.2,y+3,z],[x+3.8,y+4.6,z],.22)}
  }))
  // Bushes that hang on the rock
  for(const [x,z,h] of [[-46,-6,4],[-47,2,5],[-44,10,5],[-38,18,5],[-33,24,6],[-28,30,6],[-24,38,6],[-30,40,7],[-36,30,7],[-22,28,4],[-25,22,4],[-24,-32,5],[-28,-27,4],[-24,-42,6],[-21,-52,5],[-12,59,4],[-4,64,5],[6,66,6],[16,64,5],[27,58,5],[-15,-60,5],[-4,-61,5],[8,-59,4],[-34,-22,4],[-45,-16,5]])p.tree(x,z,{h,kind:'bush',ink:['#6a7f42','#7d8a4a','#5c7540'][Math.floor(k.roll()*3)]})
  p.tree(-13.4,-40,{h:11,kind:'round',ink:'#5f7a3c'});p.tree(20.4,-10,{h:9,kind:'round',ink:'#6c8743'})
}

/** Small windows with shutters on the houses of the survey: rows on every wall that stands free. */
function houses(k,ground,data){
  const inside=(b,x,z)=>b.foot.some(r=>within(r,x,z)),near=data.filter(b=>!b.skip).map(b=>{const r=b.foot[0];return [b,Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))]}),shut=['#8d9aa0','#9a8468','#7f8f80','#a9a294','#8a6a5a'],roll=(x,z)=>Math.abs(Math.sin(x*12.9+z*78.2)*43758.5)%1
  for(const [b] of near){const paint=shut[Math.floor(roll(b.foot[0][0][0],b.foot[0][0][1])*5)];for(const [kind,rings] of b.faces){
    if(kind!==1&&kind!==3)continue;const r=rings[0],lo=Math.min(...r.map(p=>p[1])),hi=Math.max(...r.map(p=>p[1]));let far=0,A,B;for(const p of r)for(const q of r){const d=Math.hypot(p[0]-q[0],p[2]-q[2]);if(d>far){far=d;A=[p[0],p[2]];B=[q[0],q[2]]}}
    if(far<2.4||hi-lo<3)continue;const abbey=Math.hypot((A[0]+B[0])/2-163,(A[1]+B[1])/2+135)<34;let f=face(A,B);const m=f.at(far/2,.3);if(inside(b,...m))f=face(B,A);if(abbey){if(far>3&&hi-lo>9)for(let i=0,c=Math.max(1,Math.round(far/6));i<c;i++){const u=far*(i+.5)/c,y=hi-9.5;k.using({loose:true,ink:'#454b50',kind:GLASS},()=>k.polygon([[-.7,0],[.7,0],[.7,5.6],[.4,6.5],[0,7],[-.4,6.5],[-.7,5.6]].map(([a,e])=>at(f.at(u+a,.05),y+e))))}continue}const n=Math.max(1,Math.floor(far/3.5)),c=f.at(far/2,1),soil=Math.max(lo,ground(...c));
    for(let i=0;i<n;i++)for(let s=0,y=soil+.9;y<hi-1.7;y+=3,s++){
      const u=far*(i+.5)/n,[x,z]=f.at(u,.6);if(near.some(([o,x0,z0,x1,z1])=>o!==b&&x>x0&&x<x1&&z>z0&&z<z1&&o.top>y+1&&inside(o,x,z)))continue
      const w=.42,h=1.35,t=roll(x+s,z),door=!s&&t<.35,q=(a,e,d)=>at(f.at(u+a,d),y+e);k.using({loose:true,ink:door?'#6f5844':'#4b5054',kind:door?WOOD:GLASS},()=>k.quad(q(-w,door?-.9:0,.03),q(w,door?-.9:0,.03),q(w,h,.03),q(-w,h,.03)));if(!door&&t>.45)k.using({loose:true,ink:paint,kind:WOOD},()=>{k.quad(q(-w*2.1,0,.05),q(-w,0,.05),q(-w,h,.05),q(-w*2.1,h,.05));k.quad(q(w,0,.05),q(w*2.1,0,.05),q(w*2.1,h,.05),q(w,h,.05))})
    }}}
}

export const castle=surveyed({
  id:'foix',name:['Château de Foix','Burg Foix'],place:['France','Frankreich'],spot:[1.6047,42.9657],zero:437,survey:250,office:'fr',woods:[250,.12],park:210,reach:250,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf([[[-20,-56],[16,-58],[27,-61],[36,-37],[46,-25],[42,-8],[44,3],[31,28],[26,52],[14,62],[2,62],[-18,52],[-14,24],[-38,4],[-42,-11]],[[-12,-104],[34,-104],[40,-62],[-22,-66],[-24,-78]]]),
  level:[[COURT,2],[[[-17,-52],[-8,-54],[8,-50],[14,-49],[8,-40],[-18,-38]],-3]],
  look:{loose:true,wall:['#dfd3bd',6],trim:'#e6dcc6',eaves:0,finial:0,windows:null,chimneys:false,parts:[],paintRoof:(x,y,z)=>{if(SLATED.some(([a,b,q])=>Math.hypot(x-a,z-b)<q))return ['#7d858c',SLATE];const t=Math.sin(x*.31+z*.17)+Math.sin(z*.23-x*.11);return [t>1.1?'#b07a62':t>.2?'#9c7565':t>-.8?'#8b6d61':'#a57f69',TILES]}},
  soil:{uGrass:'#5d7640',uDry:'#7d8d50',uSoil:'#776c55',uRock:'#aaa79c',uTree:'#3a5230',uPath:'#a49b88'},
  home:[[2,4,8],242,9,125],mini:{view:[[0,2,2],245,14,150],foot:-24},
  sights:[[['Three towers','Drei Türme'],[0,14,10],262,8,75],[['Round tower','Rundturm'],[4,14,42],200,4,62],[['Town side','Stadtseite'],[8,8,0],95,16,95],[['Between the towers','Zwischen den Türmen'],[-4,18,-6],150,26,46],[['North tip and palace','Nordspitze und Palast'],[4,-16,-66],15,22,95],[['From above','Von oben'],[2,0,0],200,58,240]],
  stages:[[2026,['Today','Heute'],['Three towers and their walls on the rock, the governor’s palace below and the old town around them.','Drei Türme und ihre Mauern auf dem Felsen, darunter der Gouverneurspalast und ringsum die Altstadt.']]],
  story:[['The castle appears in writing around the year 1000: one tower with a wall around it. When Roger the Old died about 1012, his son Bernard received Foix and became its first count.','Um das Jahr 1000 wird die Burg erstmals erwähnt: ein Turm mit einer Mauer ringsum. Als Roger der Alte um 1012 starb, erhielt sein Sohn Bernard Foix und wurde dessen erster Graf.'],
    ['Seals from the end of the 12th century already show two square towers joined by a building. In the 1210s, during the crusade against the Cathars, Simon de Montfort tried in vain to take the castle. Its best-known lord, Gaston Fébus (1331 to 1391), ruled mostly from Orthez.','Siegel vom Ende des 12. Jahrhunderts zeigen bereits zwei viereckige Türme mit einem Verbindungsbau. In den 1210er Jahren versuchte Simon de Montfort im Kreuzzug gegen die Katharer vergeblich, die Burg zu erobern. Ihr bekanntester Herr, Gaston Fébus (1331 bis 1391), regierte meist von Orthez aus.'],
    ['The round tower followed in the 15th century. Through Henry IV, the last count, Foix came to the French crown, which it formally joined in 1607. Later the towers served as a prison until the 19th century. After it became a protected monument in 1840, Paul Boeswillwald had the prison buildings pulled down. Today the castle is a museum, renewed in 2019.','Im 15. Jahrhundert kam der Rundturm hinzu. Durch Heinrich IV., den letzten Grafen, fiel Foix an die französische Krone, mit der es 1607 vereinigt wurde. Später dienten die Türme bis ins 19. Jahrhundert als Gefängnis. Nachdem die Burg 1840 unter Schutz gestellt war, ließ Paul Boeswillwald die Gefängnisbauten abreißen. Heute ist sie ein Museum, 2019 erneuert.']],
  about:['The rock, the town and the place, width and height of the towers and main walls come from the laser survey and maps of the French mapping agency. Windows, merlons, corbels, roofs and the lantern are drawn by hand after photographs. The governor’s palace and the houses are shown as simple measured blocks with windows added by rule. Estimated are the town side of the towers, the small walls along the path, the inner courts and the exact shape of the cliffs. The rooms are not shown.','Felsen, Stadt sowie Ort, Breite und Höhe der Türme und Hauptmauern stammen aus Laservermessung und Karten der französischen Landesvermessung. Fenster, Zinnen, Kragsteine, Dächer und die Laterne sind nach Fotografien von Hand gezeichnet. Der Gouverneurspalast und die Häuser sind einfache vermessene Körper, ihre Fenster nach Regeln ergänzt. Geschätzt sind die Stadtseite der Türme, die kleinen Mauern am Weg, die inneren Höfe und die genaue Form der Felswände. Das Innere ist nicht dargestellt.'],
  bare:BARE,more,
  sources:[['Sites touristiques Ariège: Château de Foix, press file 2024 (PDF, French)','https://www.sites-touristiques-ariege.fr/wp-content/uploads/2024/04/DP-Chateau-2024.pdf'],['Ministère de la Culture: Château de Foix (French)','https://pop.culture.gouv.fr/notice/merimee/PA00093793']]
})
