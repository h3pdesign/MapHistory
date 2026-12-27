import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round} from './valois.js'
import {area,ASHLAR,cutWall,DARK,EARTH,frame,grow,IRON,LEAVES,outline,PAVING,PLAIN,rect,RUBBLE,WATER,WOOD,within} from './kit.js'
import {chance,ruins} from './ruin.js'

// Drawn by hand after photographs, on heights measured by laser. 0 is 90 m above the sea, a metre or two under the middle ward.
const CHALK='#e9e2cf',PALE='#ded5bf',FLINT='#c4b89f',BROWN='#b9ab92',OLD='#b3a78f',GRASS='#71874a',IVY='#5d7240',DUST='#ddd4bf'
const BARE=[[[-62,-48],[-53,-53],[-44,-47],[-32,-43],[-20,-37],[-10,-27],[4,-31],[24,-12],[40,-10],[60,2],[78,16],[96,30],[96,48],[84,56],[62,54],[34,42],[20,36],[4,34],[-26,26],[-42,22],[-44,8],[-48,-14],[-54,-30]]]
// The Seine of the map and its islands; its level by the laser.
const SEINE=[[-1287,1768],[-1163,1686],[-990,1548],[-951,1481],[-734,1238],[-684,1097],[-678,1000],[-625,672],[-581,543],[-478,441],[-417,369],[-391,318],[-371,231],[-374,166],[-403,51],[-498,-166],[-593,-290],[-690,-483],[-833,-674],[-966,-856],[-839,-1060],[-686,-908],[-541,-819],[-436,-688],[-392,-633],[-354,-522],[-304,-422],[-282,-227],[-243,-209],[-234,-163],[-250,-28],[-257,-26],[-270,-170],[-280,-172],[-258,98],[-245,134],[-236,215],[-241,279],[-295,409],[-406,592],[-435,683],[-466,853],[-453,901],[-488,1099],[-656,1361],[-883,1645],[-954,1700],[-1165,1833]]
const ISLES=[[[-478,-592],[-722,-806],[-791,-874],[-748,-780],[-585,-549],[-505,-468],[-470,-452],[-463,-537]],[[-525,-270],[-571,-321],[-588,-314],[-561,-262],[-507,-196]],[[-607,-414],[-581,-367],[-537,-321],[-580,-402],[-599,-420]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r
const KEEP=[-34.6,-15.3],BEAK=105,near=(a,b)=>((a-b)%360+540)%360-180

// The inner wall, seen from above with the clock: its outer line without the scallops, [x, z, top].
const NORTH=[[-44.2,-41.6,12.6],[-40.5,-41.6,13.7],[-36.5,-41.7,14],[-32.3,-40.2,14],[-28,-37.8,13.9],[-24.7,-35.6,13.8],[-20.8,-32.7,13.9],[-17.2,-29.7,14.4],[-14.6,-27,14.6],[-13,-24.9,14.5]]
const SOUTH=[[-10.9,-21,14.3],[-9.2,-18,14],[-8,-14.6,13.5],[-7,-10.6,13.2],[-7.4,-7.4,13.1],[-9.2,-4.4,13.1],[-12,-1.3,13.6],[-15.6,1.4,15.1],[-18.4,2.7,14.3],[-22.5,3.6,14],[-26,3.4,13],[-29.6,2.1,12.7],[-32.4,.3,13.6]]
const INNER=[...NORTH,...SOUTH,[-35,-2],[-36.4,-7],[-42,-18],[-48,-26.5],[-48.7,-36.5],[-50.4,-41.6]].map(([x,z])=>[x,z])

function more(k,ground,p){k.using({ink:CHALK,kind:ASHLAR},()=>{
  const m=mason(k,{stone:CHALK,trim:PALE,roof:'#777',metal:'#5b5f60'}),r=ruins(k,ground),t=tools(k,m)
  ward(k,m,r,t);keep(k,m,r,t);lodge(k,m,r,t);middle(k,m,r,t,ground);outer(k,m,r,t,ground);nature(k,m,r,t,p,ground)
})}

function tools(k,m){
  const {loose}=m
  /** Two lights under a blind pointed arch, or two plain ones. Gives the opening for its wall. */
  const twin=(f,u,y,w,h,{arch=true,grille=false}={})=>{
    const q=(a,b,o)=>{const [x,z]=f.at(u+a,o);return [x,b,z]},rise=arch?w*.55:0,l=(w-.22)/2,top=y+h-rise*.95,d=-.26
    loose('#2a2722',DARK,()=>{for(const s of [-1,1]){const a=s*(l/2+.09);k.quad(q(a-l/2,y+.02,d+.03),q(a+l/2,y+.02,d+.03),q(a+l/2,top,d+.03),q(a-l/2,top,d+.03));}})
    if(grille)loose('#4d4c48',IRON,()=>{for(let i=1;i<5;i++)for(const s of [-1,1]){const a=s*.09+s*l*i/5;k.beam(q(a,y,d+.07),q(a,top,d+.07),.035)}})
    loose(PALE,PLAIN,()=>m.block(f,u-w/2-.12,u+w/2+.12,y-.16,y,.05))
    return [f.at(u),y,arch?'pointed':'rect',w,h,.26,'stone']
  }
  /** Bars of iron before a dark opening. */
  const bars=(f,u,y,w,h,o=-.2,n=6)=>loose('#4a4844',IRON,()=>{const q=(a,b)=>{const [x,z]=f.at(u+a,o);return [x,b,z]};for(let i=0;i<=n;i++){const a=-w/2+w*i/n,t=h-(Math.abs(a)/(w/2))**2*w*.4;k.beam(q(a,y),q(a,y+t),.05)}for(let i=1;i<n;i++){const b=h*i/n,e=b>h-w*.4?w/2*Math.sqrt(Math.max(0,(h-b)/(w*.4))):w/2;k.beam(q(-e,y+b),q(e,y+b),.05)}})
  /** A lump of fallen or broken wall between heights, with a ragged top. */
  const lump=(ring,y0,y1,{ink=FLINT,lean=.35,n=5,tip=[0,0],rough=.22}={})=>{
    const c=[0,1].map(i=>ring.reduce((s,q)=>s+q[i],0)/ring.length),fine=pos(ring).flatMap((a,i,l)=>{const b=l[(i+1)%l.length],n_=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/1.1));return Array.from({length:n_},(_,j)=>[a[0]+(b[0]-a[0])*j/n_,a[1]+(b[1]-a[1])*j/n_])})
    const rows=[];for(let j=0;j<=n;j++){const t=j/n,s=1-lean*t**1.4;rows.push(fine.map(([x,z],i)=>{const e=s*(1+rough*chance(x+j,z,j+1)*(j?1:.3));return [c[0]+(x-c[0])*e+tip[0]*t,y0+(y1-y0)*t+(j===n?chance(x,z,9)*.5*rough/.22:j?chance(z,x,j)*.2:0),c[1]+(z-c[1])*e+tip[1]*t]}))}
    k.using({ink,kind:RUBBLE},()=>k.sweep(rows))
  }
  return {twin,bars,lump}
}

/** The inner ward: the wall of round scallops and the gate. */
function ward(k,m,r,{bars}){
  const {loose}=m
  const line=(list,long)=>{
    // A smooth line through the points, cut into scallops of the same length.
    const fine=[];for(let i=0;i<list.length-1;i++){const [a,b,c,d]=[list[Math.max(0,i-1)],list[i],list[i+1],list[Math.min(list.length-1,i+2)]];for(let j=0;j<10;j++){const t=j/10;fine.push(b.map((v,e)=>.5*(2*v+(c[e]-a[e])*t+(2*a[e]-5*v+4*c[e]-d[e])*t*t+(3*v-a[e]-3*c[e]+d[e])*t*t*t)))}}fine.push(list.at(-1))
    const s=[0];for(let i=1;i<fine.length;i++)s.push(s[i-1]+Math.hypot(fine[i][0]-fine[i-1][0],fine[i][1]-fine[i-1][1]))
    const get=v=>{let i=1;while(i<s.length-1&&s[i]<v)i++;const t=(v-s[i-1])/(s[i]-s[i-1]);return fine[i-1].map((a,e)=>a+(fine[i][e]-a)*t)},n=Math.round(s.at(-1)/long);return Array.from({length:n+1},(_,i)=>get(s.at(-1)*i/n))
  }
  const run=(list,seed)=>{
    const cusp=line(list,3.55),m_=8,pts=[]
    cusp.slice(0,-1).forEach((a,i)=>{const b=cusp[i+1],f=face([b[0],b[1]],[a[0],a[1]]),L=f.long,R=(L*L/4+.92*.92)/2/.92,e=Math.asin(L/2/R)
      for(let j=0;j<(i===cusp.length-2?m_+1:m_);j++){const w=-e+2*e*j/m_,u=L/2-Math.sin(w)*R,o=.92-R+Math.cos(w)*R,q=f.at(u,o-.35),n=[f.n[0]*Math.cos(w)-f.d[0]*Math.sin(w),f.n[1]*Math.cos(w)-f.d[1]*Math.sin(w)];pts.push({p:q,n,f:f.n,i,j,h:a[2]+(b[2]-a[2])*j/m_,in:f.at(L*(1-j/m_),-3)})}})
    let far=0
    pts.slice(0,-1).forEach((a,i)=>{
      const b=pts[i+1],na=a.n,nb=b.j?b.n:a.n.map((v,e)=>v),l=Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1]),q=(s,y,w)=>[s.p[0]+w[0]*(Math.max(0,13.5-y))*.105,y,s.p[1]+w[1]*(Math.max(0,13.5-y))*.105]
      const top=a.h+.24*chance(a.i,seed,3)+.13*chance((a.i*8+a.j)>>1,seed),foot=3.6+.5*chance(a.i*3+(a.j>>1),seed,7),nn=(...v)=>v.map(([x,z])=>[x*.99,.1,z*.99])
      const wall=(y0,y1,ink,kind,out=0)=>k.using({ink,kind},()=>{const s=(e,y,w)=>{const c=q(e,y,w);return [c[0]-w[0]*out,y,c[2]-w[1]*out]};k.quad(s(b,y0,nb),s(a,y0,na),s(a,y1,na),s(b,y1,nb),[[-far-l,y0],[-far,y0],[-far,y1],[-far-l,y1]],nn(nb,na,na,nb))})
      wall(foot,top,CHALK,ASHLAR);wall(1.6,foot,FLINT,RUBBLE,.28)
      // Under the broken lower edge of the smooth face.
      const e0=q(a,foot,na),e1=q(b,foot,nb),in_=(s,w)=>[s[0]-w[0]*.3,s[1],s[2]-w[1]*.3];k.quad(e0,e1,in_(e1,nb),in_(e0,na))
      const ia=at(a.in,top),ib=at(b.in,top);k.using({ink:'#d3cab4',kind:PLAIN},()=>k.quad(q(a,top,na),ia,ib,q(b,top,nb)));k.quad(at(a.in,3),at(b.in,3),ib,ia,[[far,3],[far+l,3],[far+l,top],[far,top]])
      for(const [s,w,g] of [[a,na,1],[b,nb,0]]){const c=[q(s,3,w),at(s.in,3),at(s.in,top),q(s,top,w)];g?k.quad(...c.reverse()):k.quad(...c)}
      far+=l
    })
    // The rock it stands on, green with ivy, with bare chalk between.
    const base=line(list,1.9).map(([x,z],i,l)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],w=Math.hypot(b[0]-a[0],b[1]-a[1]);return {x,z,n:[(b[1]-a[1])/w,-(b[0]-a[0])/w]}}),R=[[3.2,.9],[2.5,2.1],[-.4,3.1],[-2.6,3.9],[-5.2,5.4]]
    const w=(b,i,e)=>{const [y,o]=R[e],c=o+(e?.55*chance(i,e,seed):0);return [b.x+b.n[0]*c,y+(e?.6*chance(e,i,seed):0),b.z+b.n[1]*c]}
    k.using({ink:'#cbc7b4',kind:PLAIN},()=>base.slice(0,-1).forEach((a,i)=>{const b=base[i+1];for(let j=0;j<4;j++){const bare=j===2&&Math.sin(i*.42+seed)>.15;k.using(bare?{}:{ink:j?IVY:'#7f8d58',kind:LEAVES},()=>k.quad(w(b,i+1,j+1),w(a,i,j+1),w(a,i,j),w(b,i+1,j)))}}))
    return pts
  }
  k.using(story(['Inner wall','Innere Mauer'],['The wall of the inner ward is a row of round scallops, one beside the other, meant to scatter the force of stones that hit it. It stands on chalk, with a dry ditch cut around it.','Die Mauer des inneren Hofes besteht aus runden Bögen, einer neben dem anderen, damit die Wucht treffender Steine sich verteilt. Sie steht auf Kreide, ringsum liegt ein trockener Graben.']),()=>{
    run(NORTH,2);run(SOUTH,5)
    // The tall stump at its end over the Seine, and the plain wall to the keep.
    r.wall(pos([[-34.6,.6],[-31.4,1.9],[-29.6,-.4],[-31.4,-1.8],[-34.2,-1.2]]),[[-32.4,1.4,16.2],[-31.2,.6,16.4],[-30,-.4,14],[-34.5,0,13.2]],{rag:.7,foot:2,step:.8})
    k.solid(pos([[-36.2,-8.2],[-36.6,-5.6],[-35.6,-2],[-33.9,.6],[-32.4,-.9],[-33.4,-3],[-34,-8]]),1.6,12.4,{out:1.1})
    k.using({ink:'#ddd8ca',kind:PLAIN},()=>k.solid(pos([[-37.6,-9],[-38,-5.6],[-37,-1.4],[-35,1.6],[-32,-1],[-33,-9]]),-5,1.8,{out:2}))
  })
  k.using(story(['Gate of the inner ward','Tor des inneren Hofes'],['A narrow gate between two scallops, today reached by a footbridge over the ditch.','Ein enges Tor zwischen zwei Mauerbögen, heute über einen Steg durch den Graben erreichbar.']),()=>{
    const f=face([-10.9,-21],[-13,-24.9]),L=f.long,c=L/2,ring=(u0,u1,a,b)=>pos([f.at(u0,a),f.at(u1,a),f.at(u1,b),f.at(u0,b)])
    r.wall(ring(-.3,L+.3,-.7,-2.2),14.2,{rag:.2,foot:1.6,windows:[[...f.at(c,-.7),5.5,2.3,3.7,'pointed']]});bars(f.part(0,L,-1),c,5.5,2.2,3.6,0,7)
    k.using({ink:'#ddd8ca',kind:PLAIN},()=>k.solid(ring(-1,L+1,.8,-3),-4.6,5.5,{out:.9,top:['#cfc6b0',PAVING]}))
    // Steps up to the court between two rough walls.
    k.using({ink:FLINT,kind:RUBBLE},()=>{r.wall(ring(-2.2,c-1.3,-3,-8.2),[[-15,-17,12.6],[-19,-16,10.4]],{rag:.5,foot:4});r.wall(ring(c+1.3,L+1.4,-3,-7.4),[[-15,-25,12],[-19,-24,10.6]],{rag:.5,foot:4})})
    k.solid(ring(c-1.4,c+1.4,-2.8,-4.4),3,5.5);k.stairs([...f.at(c,-4.2),5.4],[...f.at(c,-9),8.9],2.7,{solidTo:4})
    // The footbridge.
    const a=at(f.at(c,.2),5.42),b=[2.4,1.5,-29.3],w=(t,o,y=0)=>{const d=face([a[0],a[2]],[b[0],b[2]]),[x,z]=d.at(d.long*t,o);return [x,a[1]+(b[1]-a[1])*t+y,z]}
    loose('#8c8677',WOOD,()=>k.beam(w(0,0,-.08),w(1,0,-.08),1.9,.14));loose('#8f979b',IRON,()=>{for(const o of [-.95,.95]){k.beam(w(0,o,-.25),w(1,o,-.25),.14,.3);for(const y of [.55,1.1])k.beam(w(0,o,y),w(1,o,y),.06);for(let i=0;i<=8;i++)k.beam(w(i/8,o,-.1),w(i/8,o,1.1),.06)}for(const t of [.4,.75]){const q=w(t,0,-.3);k.box(frame(q[0],q[2],30),.3,1.7,-5,q[1])}})
  })
  // The courts: grass on chalk, the lower one before the lodge cut into the rock.
  const g={top:[GRASS,EARTH],under:false}
  k.using({ink:'#d5cfbf',kind:RUBBLE},()=>{
    k.solid(pos([[-43.4,-39.4],[-37,-39.6],[-30,-36.6],[-22,-31],[-16.4,-25.6],[-20.6,-23.2],[-19.2,-19.6],[-13.4,-19],[-11.6,-13],[-11,-9],[-14,-4.6],[-19,-1],[-25,0],[-31,-1.6],[-34,-3],[-35,-8],[-33,-16],[-38.6,-23.6],[-36.6,-27.4],[-40.4,-31.6],[-42.4,-36]]),3,8.8,g)
    k.solid(pos([[-43,-41.2],[-49.6,-41.2],[-48,-36],[-47.4,-27],[-40,-21.8],[-33,-22],[-36,-28],[-41,-34]]),3,5.4,g)
    // Low walls of the rooms that stood here
    for(const [a,b,y] of [[[-29.6,-4.2],[-20.6,-4.4],9.7],[[-20.6,-4.4],[-16,-11.6],9.5],[[-16,-11.6],[-12.6,-15.6],9.6],[[-21.4,-3.6],[-20.6,-.6],9.6],[[-26,-3.6],[-26.4,-.8],9.9],[[-30.4,-6.8],[-27.6,-4.6],9.4],[[-40.6,-32],[-36.8,-27.6],9.6],[[-42.4,-36],[-40.6,-32],9.7]])r.line(a,b,.75,y,{rag:.35,foot:5})
    r.wall(pos([[-44.4,-39.6],[-42.2,-40],[-41.6,-36.6],[-43.4,-36]]),9.8,{rag:.7,foot:5});k.stairs([-41.8,-34.8,5.4],[-39.4,-38,8.8],1.5,{solidTo:4})
  })
}

/** The keep: a round tower with a beak towards the enemy, wedge buttresses and a leaning foot. */
function keep(k,m,r,{twin,bars}){
  const [X,Z]=KEEP,S=6.95,HIGH=21.1,{loose}=m,flare=y=>y>14.6?0:.27*(14.6-y)+.0
  const R=(b,y)=>{const d=Math.abs(near(b,BEAK)),e=flare(y);return (d<45?S/Math.cos((45-d)/57.2958):S)+(d<45?e*.85:e)}
  const P=(b,y,o=0)=>{const q=R(b,y)+o,a=b/57.2958;return [X+Math.sin(a)*q,y,Z-Math.cos(a)*q]}
  // Windows as [bearing, width of the flat place, list]; 343 is the great broken window over the court.
  const holes=[[343,2.9],[285,2.5],[203,2.1],[28,3.2]],half=w=>w/2/S*57.3,turns=[]
  for(let b=0;b<360;b+=7.5)if(!holes.some(([a,w])=>Math.abs(near(b,a))<half(w)+2.5))turns.push(b);turns.push(BEAK);for(const [b,w] of holes)turns.push((b-half(w)+360)%360,(b+half(w)+360)%360)
  const T=[...new Set(turns)].sort((a,b)=>a-b),rows=[-5,0,4,8.5,11,13,14.6,HIGH],rim=b=>HIGH+.28*chance(Math.round(b),4)+(Math.abs(near(b,343))<14?-.5:0),inner=3.8
  const I=(b,y)=>{const a=b/57.2958;return [X+Math.sin(a)*inner,y,Z-Math.cos(a)*inner]}
  k.using(story(['Keep','Wohnturm'],['The round tower runs out into a beak on the side of the ward. Wedges of stone stand on its wall, pointed below and broad above. The foot leans far out.','Zur Hofseite läuft der runde Turm in einen Schnabel aus. Auf seiner Mauer sitzen Keile aus Stein, unten spitz und oben breit. Der Fuß lädt weit aus.']),()=>{
    T.forEach((a,i)=>{
      const b=T[(i+1)%T.length],hole=holes.find(([c,w])=>Math.abs(near((a+(near(b,a))/2+360)%360,c))<1&&near(b,a)>half(w)*1.8),wide=R(a,HIGH)*near(b,a)/57.3
      const norm=(c,y)=>{const d=Math.abs(near(c,BEAK)),s=d<45?(BEAK+Math.sign(near(c,BEAK)||1)*45):c,q=s/57.2958,up=y<14.6?.25:0;return [Math.sin(q)*.97,up,-Math.cos(q)*.97]}
      const cut=[];let f
      if(hole){f=side(X,Z,S*Math.cos(half(hole[1])/57.3),hole[0],hole[1])}
      for(let j=0;j<rows.length-1;j++){
        const y0=rows[j],y1=rows[j+1],last=j===rows.length-2,ya=last?rim(a):y1,yb=last?rim(b):y1
        k.using({ink:j<1?'#ddd8ca':j<2?PALE:CHALK,kind:j<1?RUBBLE:ASHLAR},()=>{
          if(hole&&y0>=8.5&&hole[0]!==203||hole&&last)return
          const n=[norm(b,y0),norm(a,y0),norm(a,y1),norm(b,y1)],sm=Math.abs(near(a,BEAK))<47&&Math.abs(near(b,BEAK))<47
          const A=norm((a+near(b,a)/2+360)%360,y0);k.quad(P(b,y0),P(a,y0),P(a,ya),P(b,yb),[[-(a+near(b,a))*.12,y0],[-a*.12,y0],[-a*.12,ya],[-(a+near(b,a))*.12,yb]],sm?[A,A,A,A]:n)
        })
      }
      if(hole){
        // One leaning face with its openings, from the lower window to the top.
        const [c,w]=hole,low=c===203?14.6:8.5,top=c===343?HIGH-.45:HIGH,q=(u,y)=>{const t=u/w,A=P(b,y),B=P(a,y);return A.map((v,e)=>v+(B[e]-v)*t)},g={part:(u,o)=>{},at:(u,o=0)=>{const s=q(u,y_);const h=[Math.sin(c/57.2958),-Math.cos(c/57.2958)];return [s[0]+h[0]*o,s[2]+h[1]*o]},long:w}
        let y_=18,list=[]
        if(c===343)list=[[w/2,13.6,[[-1.1,0],[1.05,0],[1.2,2.2],[1.05,4.6],[.6,6.2],[-.15,6.5],[-.95,5.8],[-1.2,4],[-.9,2]],2.2,6.5,3.1,'open']]
        if(c===285){const o=twin(g,w/2,16.4,1.35,2.2);list.push([w/2,...o.slice(1)]);y_=11;list.push([w/2,9.9,'segment',1.8,2.8,1.1,'dark']);bars(g,w/2,9.9,1.8,2.7,-.3,6)}
        if(c===203){const o=twin(g,w/2,16.9,1.3,2.1);list.push([w/2,...o.slice(1)])}
        if(c===28)list=[[w/2,8.9,[[-1.2,0],[1.2,0],[1.25,1.9],[1.5,2.4],[1.1,2.7],[.8,3.3],[.2,3.9],[-.5,3.5],[-.9,2.9],[-1.4,2.5],[-1.25,1.8]],2.6,3.9,2.4,'dark']]
        const mid=[Math.sin(c/57.2958),-Math.cos(c/57.2958)],split=c===203?[[14.6,top]]:[[8.5,14.6],[14.6,top]]
        for(const [u0,u1] of split){
          let mine=list.filter(o=>o[1]>u0+.05&&o[1]<u1-.3&&(c!==343)&&o[1]+(o[4]||0)<u1);if(c===343&&u0>14)mine=[[w/2,14.7,[[-1.15,0],[1.15,0],[1.25,1.6],[1.05,3.8],[.6,5.2],[-.15,5.5],[-.95,4.8],[-1.2,3],[-1,1.2]],2.3,5.5,3.1,'open']]
          cutWall(k,[[0,u0],[w,u0],[w,u1],[0,u1]],mine,q,[-mid[0],-mid[1]])
        }
        if(c===343)k.using({ink:BROWN,kind:RUBBLE},()=>{const s=(u,y,o)=>{const e=q(u,y);return [e[0]+mid[0]*o,y,e[2]+mid[1]*o]};k.quad(s(.3,12.9,.03),s(2.4,13.2,.03),s(2.7,14.7,.03),s(.25,14.7,.03))})
      }
      // Top of the wall and the round room within.
      k.using({ink:'#a7a37c',kind:EARTH},()=>k.quad(P(b,hole?hole[0]===343?HIGH-.45:HIGH:rim(b)),P(a,hole?hole[0]===343?HIGH-.45:HIGH:rim(a)),I(a,HIGH-.1),I(b,HIGH-.1)))
      const iq=(u,y)=>{const A=I(a,y),B=I(b,y),L=Math.hypot(A[0]-B[0],A[2]-B[2]);return A.map((v,e)=>v+(B[e]-v)*u/L)},L=Math.hypot(I(a,0)[0]-I(b,0)[0],I(a,0)[2]-I(b,0)[2]),c=((a+near(b,a)/2)/57.2958)
      if(hole&&hole[0]===343)cutWall(k,[[0,8.9],[L,8.9],[L,HIGH-.1],[0,HIGH-.1]],[[L/2,14.7,[[-.6,0],[.6,0],[.62,3.8],[.3,5],[-.3,5],[-.62,3.8]],1.2,5,.01,'open']],iq,[Math.sin(c),-Math.cos(c)])
      else k.quad(iq(0,8.9),iq(L,8.9),iq(L,HIGH-.1),iq(0,HIGH-.1),[[a*.066,8.9],[b*.066,8.9],[b*.066,HIGH],[a*.066,HIGH]])
      if(hole&&hole[0]===285)loose('#e8eef2',PLAIN,()=>k.quad(iq(L/2-.4,16.6),iq(L/2+.4,16.6),iq(L/2+.4,18),iq(L/2-.4,18)))
    })
    k.using({ink:'#8f8a72',kind:PAVING},()=>k.lid(round(X,Z,inner+.05,30),9))
    // Wedge buttresses: broad and standing out at the top, running to a point below.
    for(const [b,w] of [[332,1.5],[359,1.45],[20,1.45],[43,1.45],[67,1.4],[88,1.4],[122,1.4],[142,1.4],[166,1.5]]){
      const d=near(b,BEAK),flat=Math.abs(d)<45,n=(flat?BEAK+Math.sign(d)*45:b)/57.2958,N=[Math.sin(n),-Math.cos(n)],U=[-N[1],N[0]],y0=b===332?11.8:12.2,c=P(b,HIGH),top=HIGH+.35*chance(b,2)+.1
      const q=(u,y,o)=>[c[0]+U[0]*u+N[0]*o,y,c[2]+U[1]*u+N[1]*o],base=y=>(flat?.85:1)*flare(y)-.25,mid=14.6,e=b===332?.5:.18
      const ring=(y,t)=>{const h=w/2*(e+(1-e)*t);return [q(-h,y,base(y)),q(h,y,base(y)),q(h,y,1.05*t+base(y)+.25),q(-h,y,1.05*t+base(y)+.25)]}
      k.sweep([ring(y0,.02),ring(mid,.36),ring(top,1)])
    }
    // The beak itself has a wedge at its edge.
    {const a=BEAK/57.2958,N=[Math.sin(a),-Math.cos(a)],U=[-N[1],N[0]],q=(u,y,o)=>[X+U[0]*u+N[0]*o,y,Z+U[1]*u+N[1]*o],D=y=>S*1.4142+flare(y)*.85*1;k.sweep([[12,.02],[14.6,.4],[HIGH+.2,1]].map(([y,t])=>[q(-1.5*t-.05,y,D(y)-1.6*t-.1),q(0,y,D(y)+1.3*t+.02),q(1.5*t+.05,y,D(y)-1.6*t-.1),q(0,y,D(y)-3)]))}
  })
}

/** Lodging of the lord of the castle on the edge over the Seine, and the outworks below it. */
function lodge(k,m,r,{twin,bars}){
  const {loose}=m
  k.using(story(['Lodging over the Seine','Wohnbau über der Seine'],['Two floors of twin windows look over the river. Below them the wall stands on the bare chalk.','Zwei Geschosse mit Zwillingsfenstern blicken über den Fluss. Darunter steht die Mauer auf der nackten Kreide.']),()=>{
    const O=[[-50.7,-41.4],[-49.5,-36.4],[-48.8,-26.4],[-41.6,-21]],I=[[-39.6,-22.6],[-46.8,-27.6],[-47.4,-36],[-48.9,-41.4]]
    // Seen from the river: left end near the outworks, right end at the keep.
    const lie=(a,b)=>face(O[a],O[b]),A=lie(0,1),B=lie(1,2),C=lie(2,3),W=[]
    const win=(f,u,y,arch=false,grille=false)=>{const q=(a,b,o)=>{const [x,z]=f.at(u+a,o);return [x,b,z]},w=1.5,h=arch?2.25:1.75;W.push([...f.at(u),y,w,h,arch?'pointed':'rect']);loose(PALE,PLAIN,()=>{k.quad(q(-.13,y,-.16),q(.13,y,-.16),q(.13,y+h,-.16),q(-.13,y+h,-.16));k.quad(q(.13,y,-.2),q(-.13,y,-.2),q(-.13,y+h,-.2),q(.13,y+h,-.2));m.block(f,u-w/2-.15,u+w/2+.15,y-.18,y,.06)
      if(arch){const p=outline('pointed',w,h).filter(c=>c[1]>1.3).map(([a,b])=>q(a,y+b,-.2));k.polygon(p);k.polygon([...p].reverse().map(c=>c))}})
      if(grille)loose('#4d4c48',IRON,()=>{for(let i=-3;i<=3;i++)if(i)k.beam(q(i*.19,y,-.3),q(i*.19,y+1.35,-.3),.035);for(const e of [.45,.9])k.beam(q(-.7,y+e,-.3),q(.7,y+e,-.3),.035)})}
    win(A,4.3,9.1);win(B,2.2,9.1);win(B,8.4,9.1);win(A,4.5,5.5,true,true);win(B,5.8,5.5,true,true);win(C,3.4,9);win(C,3.4,5.4,true,true);W.push([...C.at(6),7.4,.8,1.9,'rect'])
    r.wall(pos([...O,...I]),[[-50.5,-41.4,10.7],[-49.8,-38.6,12],[-49,-34,12.2],[-48.8,-26.4,12.3],[-41.6,-21,12.3]],{rag:.14,foot:3.4,windows:W,step:1.1})
    // The chalk under it, with a cave
    k.using({ink:'#e0dacb',kind:PLAIN},()=>{const c=[B.at(6.4,.5),-1.8,'round',1.6,2.3,1.4,'dark'];k.solid(pos([...grow(pos([...O,...I]),.45)]),-5.4,3.5,{out:.7,openings:[c]})})
    // Broken end of the lodging, and what is left between it and the scalloped wall
    r.wall(pos([[-51.2,-42.8],[-49,-43],[-48.7,-41],[-50.8,-40.8]]),[[-50.8,-42,10.2],[-49,-42,8.6]],{rag:.9,foot:2,step:.7})
    r.wall(pos([[-51.4,-46],[-49.6,-47.6],[-45.4,-44.8],[-47.6,-42.6]]),[[-50.6,-46.6,5.6],[-46.4,-44.4,7.2]],{rag:.7,foot:-8,step:.8});r.wall(pos([[-46.4,-44],[-43.4,-43.4],[-43,-40.4],[-46.4,-41.6]]),[[-46,-43,7.8],[-43.4,-42,10.6]],{rag:.7,foot:-3,step:.8})
  })
  k.using(story(['Outworks to the river','Vorwerke zum Fluss'],['A square tower stood below the lodging. Pieces of wall below it hold the slope to the Seine.','Unter dem Wohnbau stand ein eckiger Turm. Mauerstücke darunter halten den Hang zur Seine.']),()=>{
    r.wall(pos([[-58.6,-45.2],[-53,-50.8],[-48.4,-46.6],[-53.4,-41]]),2.5,{rag:.22,foot:-9.6,inner:[[[-56.6,-45.3],[-53,-48.8],[-50.6,-46.4],[-53.6,-43]]]})
    const L=[[-60.6,-47.4],[-66.8,-42.2],[-63.4,-38.4],[-61.8,-34],[-62.4,-28.4],[-60.4,-25]];k.using({ink:PALE},()=>{for(let i=0;i<L.length-1;i++)r.line(L[i],L[i+1],1.3,i<1?-8.4:-7.4,{rag:.35,foot:i>1?-20:-16})})
    r.wall(pos(round(-85,-18.4,2.7,14)),-24,{rag:.4,foot:-31,inner:[round(-85,-18.4,1.7,10)]})
  })
}

/** The middle ward: chapel, cellar and the broken towers. */
function middle(k,m,r,{lump},ground){
  k.using({...story(['Middle ward','Mittlerer Hof'],['The large windows belonged to a building against the outer wall. Low walls lie bare in front of them. A round well head and broken towers mark the rest of the ward.','Die großen Fenster gehörten zu einem Gebäude an der Außenmauer. Davor liegen niedrige Mauern frei. Eine runde Brunnenfassung und zerbrochene Türme zeigen den Rest des Hofes an.']),ink:PALE,kind:RUBBLE},()=>{
    const a=[6.6,25.2],b=[-21.2,18.6],f=face(b,a),L=f.long,W=[],on=(t,y,w,h,kind,...more)=>W.push([...f.at(L*(1-t),1),y,w,h,kind,...more])
    // Read from the court, from its left end: parts of its length.
    on(.215,5.3,2.2,2.9,'segment');on(.455,4.5,1.8,3.3,'segment');for(const [t,w] of [[.19,1.3],[.37,1.15],[.55,1.5]])on(t,1.1,w,1.9,'round')
    const n=[f.n[0],f.n[1]],q=(t,o)=>f.at(L*(1-t),o),top=[[...q(0,0),9.4],[...q(.3,0),9.3],[...q(.62,0),8.4]]
    r.wall(pos([q(0,1),q(.63,1),q(.63,-1),q(0,-1)]),top,{rag:.22,foot:-3.4,windows:W})
    r.wall(pos([q(.63,1),q(.7,1),q(.7,-1),q(.63,-1)]),4.9,{rag:.2,foot:-3.4});r.wall(pos([q(.7,1),q(1,1),q(1,-1),q(.7,-1)]),[[...q(.7,0),8],[...q(1,0),6.9]],{rag:.25,foot:-3.6,windows:[[...f.at(L*.27,-1),1.2,1.1,1.6,'round','dark',.7],[...f.at(L*.12,-1),1.1,1.1,1.6,'round','dark',.7]]})
    // Smooth stone low on the inner side
    k.using({ink:CHALK,kind:ASHLAR,loose:true},()=>{const g=face(q(0,-1.03),q(1,-1.03));for(const [u,v,y] of [[3,8.6,.7],[9,12.2,.4],[13.4,18.4,.9],[19.6,27.6,2.6]])m.block(g,u,v,-1.6,y,.02,-.1);void n})
    // The slim piece of wall on the edge
    r.wall(pos([[-39.4,14.4],[-37.4,14.2],[-36.6,15.8],[-33,18.4],[-33.6,20.2],[-39,18]]),[[-38.6,14.6,10.4],[-37,17,10.6],[-33.6,19,9.2]],{rag:.45,foot:-7,windows:[[-35.6,16.4,3.4,.6,1.6,'rect'],[-36.6,16,-.2,1,1.4,'round','dark'],[-34.8,17.4,-.2,1,1.4,'round','dark']]})
    // Walls laid bare
    for(const [p,q_,w,y] of [[[-8.6,10],[-9.4,20],1.5,2.2],[[-6.6,11],[-2,12],1.3,2],[[0,12],[10,14.6],1.4,2],[[8.6,11.8],[10,14.4],1.6,2.3],[[13,12.4],[10.8,21.4],1.4,2.1],[[-6,17.2],[10.2,20.4],1,1.3],[[-23,14.6],[-15.4,13.2],.9,.2]])r.line(p,q_,w,y,{rag:.2,foot:-2})
    k.using({ink:'#c9c0aa',kind:ASHLAR},()=>k.solid(round(17.7,-5.5,1.9,20),0,3,{holes:[round(17.7,-5.5,1.45,16)],top:[DUST,PAVING]}));k.using({ink:IVY,kind:LEAVES},()=>k.lid(round(17.7,-5.5,1.5,16),2.7))
    // Broken towers
    lump([[9.4,24.4],[15.4,23.4],[17.4,28],[13.8,29.8],[9.8,31]],-5,3.4,{lean:.3});lump([[11.6,23.6],[14.8,23.6],[15.2,27],[12,27.6]],1,7.8,{lean:.72,tip:[.4,-.4]});lump([[10,28],[13,28],[13,33.8],[10.6,34]],-6,1.6,{lean:.5,tip:[-.2,-2]})
    lump([[21.4,12.2],[24,12.2],[24.4,15.4],[21.6,15.6]],0,5.6,{lean:.4,ink:PALE});lump([[24.6,4.8],[29.6,3.8],[31,8],[27.6,11],[24,10]],0,3.6,{lean:.3,ink:OLD});lump([[26,1],[30.6,.6],[30.4,3.4],[27,4]],-2,2.4,{lean:.4,ink:OLD})
    lump([[31.6,-7.6],[36.4,-7.4],[36.8,-3.6],[32,-3.2]],-5.4,1,{lean:.3});lump([[32.4,-7],[35.6,-6.6],[35.8,-4.2],[32.8,-3.8]],0,7.4,{lean:.62,tip:[.3,0]})
  })
  void ground
}

/** The outer work: a castle of its own before the main one, towards the only side that can be reached on level ground. */
function outer(k,m,r,{lump},ground){
  const {block}=m
  k.using({...story(['Outer work','Vorburg'],['A triangle of walls and towers with a ditch of its own stands before the main castle, towards the hill.','Ein Dreieck aus Mauern und Türmen mit eigenem Graben steht vor der Hauptburg, zum Hang hin.']),ink:BROWN,kind:RUBBLE},()=>{
    // The great round tower at the point, open to the court.
    const [X,Z]=[84.4,42.6],ring=[],a=[...Array(21)].map((_,i)=>-38+i*13.6),q=(b,s)=>[X+Math.sin(b/57.2958)*s,Z-Math.cos(b/57.2958)*s];ring.push(...a.map(b=>q(b,4.5)),...a.map(b=>q(b,2.1)).reverse())
    r.wall(pos(ring),[[X+3,Z,21.3],[X,Z+4,20.8],[...q(-38,3.4),18.6],[...q(234,3.4),19.6]],{rag:.5,foot:5,step:1})
    k.using({ink:PALE,kind:ASHLAR},()=>{const s=(y,g)=>round(X,Z,g,30).map(([x,z])=>[x,y,z]);k.solid(round(X,Z,4.55,30),1,8,{out:1.4});void s})
    r.wall(pos([q(-40,4.3),q(-58,4.2),q(-60,2.2),q(-40,2.2)]),[[...q(-50,3),12.4]],{rag:1.4,foot:5,step:.7});r.wall(pos([q(-58,4.2),q(-78,4.2),q(-78,2.2),q(-60,2.2)]),[[...q(-68,3),19.4]],{rag:.9,foot:8,step:.7,windows:[[...q(-68,4.2),8.2,1,1.9,'round']]});r.wall(pos([q(-92,4.6),q(-126,4.6),q(-126,2.2),q(-92,2.2)]),[[...q(-100,3),17.4],[...q(-126,3),19.4]],{rag:.7,foot:6,step:.8})
    // The wall to the south-west of it: ashlar in bands over rubble
    const f=face([71,47],[81.6,47.2]),L=f.long,W=[[...f.at(4.8),10.2,1,1.5,'rect','dark',1.2],[...f.at(7.6),10.6,.35,2.4,'rect','dark',1]],body=(ink,kind,lo,list,u0,u1,o=0)=>k.using({ink,kind},()=>r.wall(pos([f.at(u0,o),f.at(u1,o),f.at(u1,-2.4),f.at(u0,-2.4)]),list,{rag:kind===ASHLAR?.5:.1,foot:lo,windows:W,step:.9}))
    body(BROWN,RUBBLE,1.5,12.4,.6,L,-.1);body(PALE,ASHLAR,12.3,[[71,46,17.4],[75,46,19.8],[79,46,20.2],[81,46,17]],1,L-.8);lump([[70.2,44.4],[73.6,44],[74,47.4],[70.6,47.6]],3,11,{lean:.55,tip:[1,0],ink:BROWN})
    k.using({ink:'#a8987c',kind:RUBBLE,loose:true},()=>{for(let i=0;i<8;i++)block(f,1.4,L-1,12.7+i*.85,12.95+i*.85,.02,-.05)})
    // Low walls and stumps to the south
    r.line([64.6,46.2],[71.6,46.2],2.2,7.2,{rag:.4,foot:0});r.wall(pos(round(63.8,47,4,18)),7.4,{rag:.4,foot:-3,inner:[round(63.6,46,1.6,10)]});r.line([55.4,45.2],[60.4,45.8],2.6,[[55.4,45.2,4.6],[60.4,45.8,6.6]],{rag:.5,foot:-3})
    lump([[45.6,42],[52.6,41.4],[54.4,44],[51.6,47.4],[47,47.6]],-5,3.2,{lean:.35,ink:PALE});lump([[66,49.6],[70.4,49.4],[70,52],[66.4,52.2]],-1.6,1.4,{lean:.5,ink:PALE})
    k.using({ink:'#cbc4b4',kind:ASHLAR},()=>{r.line([35.4,35.6],[45.8,41.2],1.3,3.2,{rag:.1,foot:-4});r.line([45.6,41.4],[47,36.6],1,3.4,{rag:.1,foot:-2});r.line([35.4,35.8],[39.4,27.8],1.1,3,{rag:.1,foot:-3})})
    // The great wall to the north-east: rubble with bands of ashlar above, stepping up to a broken tower
    const N=[[54.4,8.2],[60.4,9.6],[65,12],[69.8,16.2],[74.6,20.6]],hi=[[54.6,8.6,12.4],[58,9.6,13.7],[61,10.8,14],[64.6,13,14.3],[67,15,15.2],[69,17,16.8],[71.6,19,18],[74.4,20.8,18.6]],off=2.5
    const inn=N.map(([x,z],i)=>{const p=N[Math.max(0,i-1)],n=N[Math.min(N.length-1,i+1)],l=Math.hypot(n[0]-p[0],n[1]-p[1]);return [x-(n[1]-p[1])/l*off,z+(n[0]-p[0])/l*off]}),G=(o)=>pos([...N.map(([x,z],i)=>{const d=[x-inn[i][0],z-inn[i][1]],l=Math.hypot(...d);return [x+d[0]/l*o,z+d[1]/l*o]}),...[...inn].reverse()])
    k.using({ink:FLINT,kind:RUBBLE},()=>r.wall(G(.35),[[54,8,5.6],[61,10,5.8],[66,13,7],[74,20,9.2]],{rag:.35,foot:-6.4}))
    k.using({ink:'#e0d6bf',kind:ASHLAR},()=>r.wall(G(0),hi,{rag:.55,foot:5,step:1}))
    k.using({ink:'#b5a68a',kind:RUBBLE,loose:true},()=>{for(let i=0;i<N.length-1;i++){const f=face(N[i+1],N[i]);for(let y=7+(i>2?2.6:i>1?1:0);y<[12.8,13.6,13.8,16.4][i];y+=.95)block(f,0,f.long,y,y+.28,.03,-.05)}for(let i=0;i<N.length-1;i++){const f=face(inn[i],inn[i+1]);for(let y=7;y<[12.4,13.2,13.6,15.6][i];y+=.95)block(f,0,f.long,y,y+.28,.03,-.05)}})
    r.wall(pos([[73.4,20.4],[76,19.6],[77.2,21.4],[75.6,23.8],[73,24.4],[71.6,22.6]]),[[75,20.6,20.8],[76.6,21.6,19.2],[73,24,14]],{rag:.7,foot:-1,step:.8});r.wall(pos([[52.4,7.4],[57,5.8],[58.2,8],[54.6,12],[52.6,11]]),[[55.6,8,11.6],[53,10,7.4]],{rag:1.2,foot:-3,step:.8})
    // The low rampart from there to the great tower
    k.using({ink:FLINT},()=>r.wall(pos([[75.8,20.6],[79.4,21.6],[81.4,27],[83,33],[86.4,37.6],[83,39.6],[79.6,33.4],[77.6,28],[75.4,25]]),[[77,22,9.2],[80,28,8.8],[84,37,8.6]],{rag:.5,foot:-1}))
    k.solid(pos([[74,24],[78,29],[82,38],[74,44],[60,44],[54,43],[47,40],[42,24],[48,10],[56,12],[64,15],[70,20]]),-1,1.4,{top:[GRASS,EARTH]})
    // The block with the hollow at the north-west corner
    r.wall(pos([[46,-1.4],[48.6,-1.8],[49,1],[48,6.8],[45,7.4],[45.2,3]]),[[47.4,-1,4.4],[47,3,7.6],[46,7,4.8]],{rag:1.1,foot:-5.4,step:.9,windows:[[45.4,2.6,-1.4,2.2,3.6,'segment','dark',1]]})
  })
  void ground
}

function nature(k,m,r,t,p,ground){
  const {loose}=m
  // Bare chalk on the slope to the Seine, after the aerial picture
  k.using({ink:'#d6d1c2',kind:PLAIN},()=>{for(const [x,z,l,w,turn,up,down] of [[-76,-44,6,3,30,2,8],[-79,-36,5,3,20,2,7],[-72,-8,9,3,150,2,7],[-68,10,8,3,160,2,7],[-61,-3,5,2,160,1,4],[-54,42,8,3,130,2,8],[-42,52,8,3.4,130,2,9],[-30,60,8,3.4,120,2,9],[-22,62,6,3,100,2,8],[-60,22,5,2,140,1,5]]){const y=ground(x,z);r.crag(x,z,l,w,turn,y-down,y+up*.5,{lean:.35,tip:.5,rows:4})}
    for(const [x,z,s] of [[-4,8,3],[1,4,2.6],[4,-2,2.8],[5,-10,3],[3,-18,3],[2.4,-24,2.4]]){const y=ground(x-2,z);r.crag(x-1.6,z-.6,s,1.3,x<0?50:5,y-3,1.4,{lean:.2,tip:.6})}
    r.crag(-46,-66,6,3.6,120,-12,-6.6,{lean:.5,tip:.5});r.crag(94,54,4,2,60,-4,3,{tip:.5})})
  loose('#d9d6cd',PLAIN,()=>{for(const [x,z,l,w,turn] of [[-57,-88,8,6,40],[24,60,6,5,50]]){const y=ground(x,z);k.solid(rect(frame(x,z,turn),l,w),y-1.4,y+.35);k.solid(rect(frame(x,z,turn),l,.25),y+.3,y+1.3)}})
  for(const [x,z,h] of [[84,22,5],[89,20,5.5],[92,26,5],[86,27,4.5],[90,32,6.4],[94,34,5.4],[88,35,5],[46,-9,6.5],[42,-8,5],[51,-1,3.6],[57,1,4],[63,4,3.6],[-14,34,5.6],[-5,37,5.6],[21,50,6],[-50,-44.8,2.4],[-57,-38,4],[-59,-33,4.4],[-55,-27,3.4],[-50,-21,3],[-46,-13,3],[-45,-7,3.2]])p.tree(x,z,{h,kind:'bush',ink:['#4f6a35','#5b763b','#64793f'][Math.floor(k.roll()*3)]})
  k.using({ink:'#61747a',kind:WATER,loose:true},()=>k.lid(SEINE,-80.7,ISLES));for(const r of ISLES)for(let i=0;i<14;i++){const c=pos(r),a=c[i%c.length],b=c[(i+3)%c.length],t_=k.roll();p.tree(a[0]+(b[0]-a[0])*t_,a[1]+(b[1]-a[1])*t_,{h:13+k.roll()*5,kind:'crown'})}
  const c=[-28.6,-1.2];loose('#d8d6d0',PLAIN,()=>k.cone(...c,.05,.04,8.8,18.4,6));loose('#b5382f',9,()=>k.box({x:c[0]+.85,z:c[1]+.3,ux:.94,uz:.34,turn:110},1.7,.05,16.2,18.2))
  void t
}

export const castle=surveyed({
  id:'gaillard',name:['Château Gaillard','Château Gaillard'],place:['Les Andelys, France','Les Andelys, Frankreich'],spot:[1.40314,49.23798],zero:90,survey:250,office:'fr',woods:[260,.05],park:200,reach:260,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:(x,z)=>clearOf(BARE)(x,z)||within(SEINE,x,z)&&!ISLES.some(r=>within(r,x,z)),
  level:[[grow(pos(INNER),3.4),-5],...ISLES.map(r=>[r,-78]),[SEINE,-86]],
  look:{loose:true,wall:['#e6dcc8',6],trim:'#e9e0cf',windows:{wide:.9,high:1.4,every:3.2,story:3},parts:[]},
  soil:{uGrass:'#6b8347',uDry:'#93975c',uSoil:'#b3a98e',uRock:'#d8d2c2',uTree:'#41582f',uPath:'#cdc5b0'},
  sun:[112,40],home:[[8,2,4],58,17,215],mini:{view:[[10,2,4],55,24,230],foot:-9},
  sights:[[['Keep and inner wall','Wohnturm und innere Mauer'],[-26,6,-20],52,14,95],[['From the outer work','Von der Vorburg'],[-10,5,-4],118,15,112],[['Over the Seine','Über der Seine'],[-40,3,-14],252,-3,92,undefined,[215,40]],[['The keep from the court','Der Wohnturm vom Hof'],[-33.8,14.6,-15.6],14,2,19],[['Lodging and outworks','Wohnbau und Vorwerke'],[-46,3,-32],318,4,72,undefined,[250,38]],[['Middle ward','Mittlerer Hof'],[-6,3,16],28,10,52],[['Outer work','Vorburg'],[68,7,26],35,12,85],[['From above','Von oben'],[12,0,2],196,50,270,undefined,[215,42]]],
  stages:[[2026,['Today','Heute'],['The ruin above the Seine, with the keep, the scalloped wall and the broken outer work.','Die Ruine über der Seine mit Wohnturm, Mauerbögen und zerbrochener Vorburg.']]],
  story:[['Richard the Lionheart, king of England and duke of Normandy, had this castle built between 1196 and 1198 on a spur about 90 metres above the Seine. It was to protect Normandy from King Philip II of France.','Richard Löwenherz, König von England und Herzog der Normandie, ließ diese Burg zwischen 1196 und 1198 auf einem Bergsporn etwa 90 Meter über der Seine bauen. Sie sollte die Normandie vor König Philipp II. von Frankreich schützen.'],
    ['Richard died in 1199. Philip II laid siege to the castle in 1203. About 1,200 people had fled to it from the village; they were driven out in winter, and many died of hunger and cold between the two camps. On 6 March 1204 the castle surrendered, and the English rule over Normandy came to its end.','Richard starb 1199. Philipp II. belagerte die Burg ab 1203. Etwa 1200 Menschen aus dem Ort hatten sich in sie geflüchtet; im Winter wurden sie hinausgeschickt, und viele starben zwischen den Lagern an Hunger und Kälte. Am 6. März 1204 ergab sich die Burg, und die englische Herrschaft über die Normandie ging zu Ende.'],
    ['It changed hands several more times in the Hundred Years’ War. In 1599 Henry IV allowed its stones to be taken away, but not the keep to be pulled down. Since 1862 the ruin has been a listed monument.','Im Hundertjährigen Krieg wechselte sie noch mehrmals den Besitzer. 1599 erlaubte Heinrich IV., ihre Steine abzutragen, nicht aber, den Wohnturm niederzulegen. Seit 1862 steht die Ruine unter Denkmalschutz.']],
  about:['The ground and the place, width and height of the walls come from the laser survey of the French mapping agency, the plan of the keep with its wedges from an old measured drawing. Windows, gate, scallops and broken edges are drawn by hand after photographs, to about half a metre. The scallops are set at even distances, so their number may differ from the real one by a few. Estimated are the feet of the walls under ivy, the shape of the fallen lumps and the chalk faces on the slope, which are simplified. The galleries in the ditch and the inside of the keep are not shown in detail.','Gelände sowie Ort, Breite und Höhe der Mauern stammen aus der Laservermessung des französischen Kartenamts, der Grundriss des Wohnturms mit seinen Keilen aus einer alten Bauaufnahme. Fenster, Tor, Mauerbögen und Bruchkanten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Mauerbögen stehen in gleichen Abständen, ihre Zahl kann daher um einige von der wirklichen abweichen. Geschätzt sind die Mauerfüße unter dem Efeu, die Form der umgestürzten Brocken und die Kreidewände am Hang, die vereinfacht sind. Die Stollen im Graben und das Innere des Wohnturms sind nicht genau gezeigt.'],bare:BARE,more,sources:[['Ministère de la Culture, DRAC Normandie: Château-Gaillard aux Andelys (French)','https://www.culture.gouv.fr/regions/drac-normandie/Dossiers/ressources/chateau-gaillard-aux-andelys'],['Préfecture de l’Eure: Historique complet de Château Gaillard (French, PDF)','https://www.eure.gouv.fr/contenu/telechargement/6577/38235/file/09+Historique+complet+de+Ch%C3%A2teau+Gaillard.pdf']]
})
