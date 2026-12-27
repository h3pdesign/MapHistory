import {pave,surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {blend,clearOf,round,shade,valois} from './valois.js'
import {area,arc,ASHLAR,CLOTH,DARK,EARTH,grow,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {chance,ruins} from './ruin.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is 180 m above the sea, a hand's breadth under the upper court.
const STONE='#cfc0a0',GREY='#bdb29c',GOLD='#d6bf90',KEEP='#c8bda4',TRIM='#dccfb0',LAUZE='#7d7468',LAUZES='#887d6e',GRASS='#7f8f50',OAK='#857a6c',BEAM='#7a624a',GRAVEL='#cdbb98',ROCK='#8d887c'
const BARE=[[[-80,-18],[-79,-30],[-74,-31],[-74,-44],[-58,-48],[-57,-62],[-53,-72],[-42,-78],[-36,-88],[-31,-84],[-20,-63],[-8,-51],[-5,-41],[0,-33],[6,-19],[13,-2],[20,10],[23,18],[19,27],[8,28],[0,24],[-10,22],[-23,12],[-31,12],[-34,5],[-43,-4],[-52,-10],[-53,-16],[-68,-20]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r
// The keep in its own axes: a along the front to the village, b outwards from it. Corners N, W, S, E.
const D=[.825,.565],Q=[-.565,.825],N=[-7.1,-10.3],W=[-12.1,-1.3],S=[-4.8,3.7],E=[.3,-5.5],go=(p,a,b)=>[p[0]+D[0]*a+Q[0]*b,p[1]+D[1]*a+Q[1]*b]
const N1=go(N,0,0),W1=go(W,0,.7),W2=go(W,3.5,.7),W3=go(W,3.5,0),BODY=[N1,W1,W2,W3,S,E]
// Lines of walls run with the clock, the outside on their left: [x, z, top].
const CURTAIN=[[-11.6,-2.2,11.9],[-14.2,-6,11.9],[-16.9,-10.2,11.4],[-17.6,-19,10.9],[-17.4,-30,10.6],[-9.2,-29.6,10.5],[-4.3,-31.9,10.6],[-2.2,-31.2,10.4],[.8,-24.4,10.4]]
const WING=[[-6.3,-21.6],[.7,-8.2],[9.2,-6.8],[.9,-24.3]],ROOMS=[[2.2,10],[11,0],[5.6,-6.2],[-3.9,4.2]],K0=[-5.5,3.95],K1=[2.6,11.3],K2=[4.8,13.3],K3=[12,.4]
const TOWER=[8.6,18.8,7.4],TURRET=[-25.4,8.1,4.3]
const BASTION=[[-55,-46.5],[-45,-39.9],[-23,-62.3],[-33,-82],[-36.6,-85],[-41,-76.5],[-47.5,-72.5],[-52,-69],[-51,-66],[-55.2,-60]]
const LOWER=[[3,11],[11.6,.6],[13.2,2.5],[15.4,6.5],[17.8,10.5],[18.8,14],[17.4,17.6],[14.6,20],[8,16]]
const COURT=[[-16,-28.6],[-3,-29.5],[0,-24],[8,-8],[-4,-9],[-9,-7],[-12,-4],[-15.6,-10]]

function more(k,ground,p,data){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:LAUZE,metal:'#5f6260'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:LAUZE,lead:'#8b8880'}),R=ruins(k,ground),t=tools(k,m,o,ground,R)
  keep(k,m,o,t);curtain(k,m,o,t,p);wing(k,m,o,t);rooms(k,m,o,t);tower(k,m,o,t,p);barbican(k,m,o,t);lower(k,m,o,t,p);bastion(k,m,o,t,p)
  pave(data,COURT);const green=[[[-41,-39],[-31,-49],[-24,-46],[-19,-37],[-31,-35.4]],[[-36,-30],[-30,-32],[-24,-22],[-34,-24]]]
  pave(data,[[-46,-29],[-40,-41],[-24,-60],[-21,-63],[-12,-50],[-5,-38],[-6,-32],[-19,-31],[-20,-21],[-26,-19],[-31,-15],[-33,-9],[-22,0],[-18,4],[-20,8],[-32,-3],[-38,-14],[-40,-24]],(x,z)=>green.some(r=>within(r,x,z)))
})}

function tools(k,m,o,ground,R){
  const {loose,block}=m,spot=(f,u,y,out)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  const dark=(f,u,y,w,h,ink='#38312a')=>loose(ink,DARK,()=>{const a=f.at(u-w/2,.03),b=f.at(u+w/2,.03);k.quad(at(a,y),at(b,y),at(b,y+h),at(a,y+h))})
  /** The ground of a wall: its outer line and the line `t` metres behind it. */
  const strip=(line,t,out=0)=>{
    const l=line.map(q=>[q[0],q[1]]),e=l.slice(1).map((b,i)=>{const a=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/d,-(b[0]-a[0])/d]}),n=l.map((_,i)=>{const a=e[i-1]||e[i],b=e[i]||e[i-1],q=Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]})
    return [...l.map((q,i)=>[q[0]+n[i][0]*out,q[1]+n[i][1]*out]),...l.map((q,i)=>[q[0]-n[i][0]*t,q[1]-n[i][1]*t]).reverse()]
  }
  /** A wall with a broken top along a line of [x, z, top]. */
  const ragged=(line,t,{ink=STONE,kind=RUBBLE,rag=.3,...own}={})=>k.using({ink,kind},()=>R.wall(strip(line,t),line.map(q=>[...q]),{rag,...own}))
  /** A slot for a gun, wider at its mouth. */
  const port=(f,u,y,w=1.3,h=.42)=>{loose(TRIM,PLAIN,()=>block(f,u-w/2-.16,u+w/2+.16,y-.14,y+h+.14,.04));loose('#38312a',DARK,()=>k.quad(spot(f,u-w/2,y,.05),spot(f,u+w/2,y,.05),spot(f,u+w/2-.12,y+h,.05),spot(f,u-w/2+.12,y+h,.05)))}
  /** A roof over any ring that rises to a short ridge a b, with a wider foot. */
  function tent(ring,y,a,b,top,{ink=LAUZE,kind=SLATE,over=.4,knee=.16,squeeze=.78,posts=true,lead='#9a9c98'}={}){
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
  /** Bare rock before the foot of a wall: from the height `high` down to the ground `reach` metres away. */
  function cliff(path,high,reach,{low=ground,step=1.5,ink=[ROCK,'#7b7466','#645f56']}={}){
    const l=k.lengthOf(path,false),n=Math.max(1,Math.round(l/step)),dots=[];let i=0,far=0
    for(let j=0;j<=n;j++){const s=l*j/n;let e=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);while(s>far+e+1e-6&&i<path.length-2){far+=e;i++;e=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1])}const t=(s-far)/e;dots.push([path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t])}
    const N=dots.map((q,j)=>{const a=dots[Math.max(0,j-1)],b=dots[Math.min(n,j+1)],e=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/e,-(b[0]-a[0])/e]}),rows=[[-.05,0],[.16,.06],[.24,.2],[.42,.27],[.5,.45],[.7,.53],[.78,.76],[1,1.02]],last=rows.length-1
    const w=(j,r)=>{const [a,b]=rows[r],q=dots[j],c=reach*a+(r&&r<last?.6*chance(j>>1,r,2)+.45*chance(j,r,5):0),g=low(q[0]+N[j][0]*reach,q[1]+N[j][1]*reach)-.4;return [q[0]+N[j][0]*c,high+(g-high)*b+(r&&r<last?.7*chance(j,r,7):0),q[1]+N[j][1]*c]}
    const tint=(j,r)=>shade(ink[0],ink[1+(j>>2)%(ink.length-1)],.5+.45*chance(j>>1,r>>1,4)+.12*chance(j,r,9)),X=(j,r)=>[w(j,r),tint(j,r)]
    for(let j=0;j<n;j++)for(let r=0;r<last;r++)k.using({ink:ink[0],kind:PLAIN,loose:true},()=>{const Q=[X(j+1,r+1),X(j,r+1),X(j,r),X(j+1,r)];blend(k,Q.map(q=>q[0]),Q.map(q=>q[1]))})
  }

  /** A balcony of old boards on beams along an open line, the outside on its left. */
  const boards=(line,y,out,high)=>{
    const ring=strip(line,.05,out);k.using({ink:OAK,kind:WOOD},()=>{k.solid(pos(ring),y-.14,y);const n=line.length,edge=ring.slice(0,n),l=k.lengthOf(edge,false);k.band(edge,0,l,-.09,0,y,y+high,{closed:false});for(const [a,b] of [[ring[0],ring[2*n-1]],[ring[n-1],ring[n]]])k.beam(at(a,y+high/2),at(b,y+high/2),.08,high)})
    for(let i=0;i<line.length-1;i++){const f=face(line[i+1],line[i]);for(let u=.35;u<f.long;u+=.85){k.using({ink:OAK,kind:WOOD,loose:true},()=>k.beam(spot(f,u,y-.28,-.2),spot(f,u,y-.28,out+.15),.2));block(f,u-.14,u+.14,y-.95,y-.38,out*.55,-.1,.05)}
      loose('#6f665a',WOOD,()=>{for(let u=.3;u<f.long;u+=.3)k.quad(spot(f,u-.02,y,out+.015),spot(f,u+.02,y,out+.015),spot(f,u+.02,y+high,out+.015),spot(f,u-.02,y+high,out+.015))})}
  }
  /** A chimney with a slab on top. */
  const flue=(f,u,out,w,d,y0,y1)=>{const q=(e)=>pos([f.at(u-w/2-e,out-d/2-e),f.at(u+w/2+e,out-d/2-e),f.at(u+w/2+e,out+d/2+e),f.at(u-w/2-e,out+d/2+e)]);k.solid(q(0),y0,y1);loose(GREY,PLAIN,()=>k.solid(q(.09),y1-.16,y1+.04))}
  /** A window with a stone cross. */
  const cross=(f,u,y,w,h,own)=>o.cross(f,u,y,w,h,{n:2,cross:[.6],panes:3,rim:.16,...own})
  /** Bars and frame before a window in a broken wall. */
  const bars=(f,u,y,w,h,n=2)=>loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++){const c=u-w/2+w*i/n;block(f,c-.08,c+.08,y,y+h,.04,-.25)}for(const v of [0,.58,1])block(f,u-w/2-.08,u+w/2+.08,y+h*v-.07,y+h*v+.07,.04,-.25)})
  return {spot,dark,strip,ragged,port,tent,cliff,boards,flue,cross,bars}
}

function keep(k,m,o,{dark,tent,boards,flue,spot}){
  const {loose,block}=m,sw=face(W3,S),pier=face(W1,W2),nw=face(N1,W1),ne=face(E,N1),se=face(S,E)
  k.using({...story(['Keep','Bergfried'],['A square tower, rebuilt together with the ring wall after 1259. Its head stands out on corbels, so that stones could be dropped on attackers.','Ein viereckiger Turm, nach 1259 zusammen mit der Ringmauer neu gebaut. Sein Kopf steht auf Kragsteinen vor, so dass man Steine auf Angreifer werfen konnte.']),ink:KEEP},()=>{
    const open=[...o.cross(sw,1.05,12.4,1.15,1.9,{n:1,cross:[.62],panes:2,rim:.2}),[sw.at(.95),6.3,'rect',1.3,1.05,.4,'dark'],[sw.at(3.3),5.1,'round',.8,1.35,.5,'dark'],[sw.at(1.5),1.1,'slit',.22,1.4,.5],
      [nw.at(7.3),12.2,'round',.8,1.9,.6,'dark'],[ne.at(3.9),13.9,'point',1.2,2.1,.5,'pane'],[ne.at(4.2),8.4,'slit',.28,1.5,.5],[ne.at(6.6),5,'slit',.22,1.2,.5],[se.at(6),13.4,'rect',.5,.8,.4,'dark']]
    k.solid(pos(BODY),-12,18.1,{openings:open})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)block(sw,.4+i*.27,.47+i*.27,6.3,7.35,-.1,-.3);const c=ne.at(3.9,.02);k.beam(at(c,13.9),at(c,15.3),.14);m.arch(ne,3.9,13.9,15.4,.68,.16,.07)})
    for(const [f,u,e] of [[pier,0,0],[pier,pier.long,0],[sw,sw.long,1],[nw,0,1],[ne,ne.long,1]])m.quoins(f,u,e?0:-10,16.6,{ink:TRIM,w:.7,h:.45,out:.03})
    // Two string courses towards the court
    loose(TRIM,PLAIN,()=>{for(const y of [7.6,12.4])block(ne,0,ne.long,y,y+.18,.08);block(nw,0,3.4,12.4,12.58,.08)})
    // The crown, open under the eaves
    k.using({ink:'#a89c82',kind:PLAIN},()=>k.corbels(pos(BODY),17,{out:.62,high:1.1,wide:.3,every:.68}));loose('#443c32',DARK,()=>k.band(pos(BODY),0,k.lengthOf(pos(BODY)),-.02,.03,17.35,18.08))
    const ring=pos(grow(pos(BODY),.62)),G=[...ring].reverse(),holes=G.flatMap((q,i)=>{const f=face(q,G[(i+1)%G.length]);if(f.long<2)return [];const n=Math.max(1,Math.round(f.long/2.7));return Array.from({length:n},(_,j)=>[f.at(f.long*(j+.5)/n),19.12,'rect',.55,.5,.5,'dark'])})
    k.solid(ring,18.1,19.85,{openings:holes});loose(TRIM,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,.06,18.08,18.26))
    const c=[(N1[0]+W1[0]+S[0]+E[0])/4,(N1[1]+W1[1]+S[1]+E[1])/4],r=pos(grow(pos([N1,W1,go(S,0,.35),E]),.62));tent(r,19.95,c,c,27.9,{over:.4,knee:.17,squeeze:.74,posts:false})
    loose('#8d897f',PLAIN,()=>{k.cone(c[0],c[1],.3,.24,27.4,28.1,8);k.cone(c[0],c[1],.14,.34,28.1,28.4,8);k.cone(c[0],c[1],.3,.05,28.4,29.1,8);k.cone(c[0],c[1],.04,.02,29,30.6,5)})
    k.using({ink:KEEP,kind:ASHLAR},()=>flue(nw,3.6,-1.7,1.5,.9,19.4,24.6))
    // Wooden balconies, and the ends of beams of a longer one
    boards([sw.at(2.3),W3,W2,W1,nw.at(nw.long-1.7)],11.7,.95,1.25);boards([sw.at(4.9),sw.at(.05)],4.75,.9,.85)
    loose(OAK,WOOD,()=>{for(const u of [3,3.9,4.8])k.beam(spot(sw,u,11.3,-.1),spot(sw,u,11.3,.9),.2)})
    // The stair turret towards the court
    const T=(a,b)=>go(E,a,-b),C=[T(-1,-1.4),T(3,-1.4),T(3,2.2),T(-1,2.2)],H=pos(grow(pos(C),.45)),fc=face(T(3,2.2),T(-1,2.2)),mid=T(1,.4)
    k.solid(pos(C),0,10.9,{openings:[[fc.at(2),.75,'round',.95,2,.4,'door'],...[4.2,7].map(y=>[fc.at(2),y,'rect',.7,.95,.4,'pane'])]});k.using({ink:'#a89c82',kind:PLAIN},()=>k.corbels(pos(C),10,{out:.45,high:.8,wide:.26,every:.6}))
    const hf=face(go(T(3,2.2),.45,-.45),go(T(-1,2.2),-.45,-.45));k.solid(H,10.8,14.7,{openings:[[hf.at(2.4),12.4,'rect',.6,.8,.4,'pane']]});tent(H,14.75,mid,mid,21.4,{over:.3,knee:.15,squeeze:.78,posts:false});loose('#8d897f',PLAIN,()=>k.cone(mid[0],mid[1],.2,.05,21.1,22,7))
  });void dark
}

function curtain(k,m,o,{ragged,strip,dark,flue},p){
  const {loose,block}=m
  k.using({...story(['Ring wall','Ringmauer'],['The wall around the upper court is about 15 metres high and carries a walk. It turns its strongest side to the hill, from where an attack was most likely.','Die Mauer um den oberen Hof ist etwa 15 Meter hoch und trägt einen Wehrgang. Ihre stärkste Seite zeigt zum Hang, von wo ein Angriff am ehesten drohte.']),ink:STONE},()=>{
    const walk=CURTAIN.slice(0,7);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(pos(strip(walk,2.5)),-13,10,{top:['#b3aa97',PAVING],openings:[[[-13.4,-9],.75,'round',1.5,2.6,.6,'dark'],...[[-15,-24],[-15.1,-15],[-11,-27.1]].map(q=>[q,1.5,'round',.9,2,.5,'dark'])]}))
    ragged(CURTAIN.slice(0,8).map(q=>[q[0],q[1],q[2]]),.7,{ink:STONE,rag:.28,step:1.1,foot:9.9})
    // The room at the northern corner, open to the sky
    k.using({ink:GOLD,kind:RUBBLE},()=>k.solid(pos([[-6.6,-29.3],[-4.3,-31.9],[-2.2,-31.2],[.8,-24.4],[-2,-23.2],[-6.4,-25.6]]),-14,9.3,{top:['#b3aa97',PAVING]}));ragged([[-4.3,-31.9,10.6],[-2.2,-31.2,10.9],[.8,-24.4,9.9]],.8,{ink:GOLD,rag:.4,foot:9.2})
    // The sloping foot at the corner to the hill
    k.using({ink:'#a59d8c',kind:RUBBLE},()=>k.solid(pos([[-17.65,-30.15],[-17.75,-19.6],[-16.5,-19.6],[-16.4,-30.15]]),-6.5,2.9,{out:2.5}))
    const w=face([-17.4,-30],[-17.6,-19]),s=face([-17.6,-19],[-16.9,-10.2]),n=face([-9.2,-29.6],[-17.4,-30]),e=face([-16.9,-10.2],[-11.6,-2.2]);for(const [f,u,y] of [[w,3,5],[w,8,5.2],[s,3,3.4],[s,6.6,5.4],[n,2.4,3.2],[n,5.6,4.4],[e,3,2.4],[e,6,5.6]]){loose(TRIM,PLAIN,()=>block(f,u-.26,u+.26,y-.15,y+1.75,.03));dark(f,u,y,.14,1.6,'#2f2a24')}
    m.quoins(w,.02,3,10.3,{ink:TRIM,w:.7,h:.45,out:.03});m.quoins(n,n.long-.02,3,10.3,{ink:TRIM,w:.7,h:.45,out:.03})
  })
  k.using(story(['Well','Brunnen'],['The round well of the upper court stands under a pointed roof of shingles.','Der runde Brunnen im oberen Hof steht unter einem spitzen Dach aus Schindeln.']),()=>{
    const [x,z]=[-12.8,-23.4],y=.6;k.solid(round(x,z,1.45,24),y-.3,y+.35);k.solid(round(x,z,1.2,24),y+.3,y+1.2);loose('#2c2a26',DARK,()=>k.lid(round(x,z,.85,20),y+1.22));loose(TRIM,PLAIN,()=>{for(const [a,b] of [[-.95,0],[.95,0],[0,-.95],[0,.95]])k.beam([x+a,y+1.1,z+b],[x+a,y+2.1,z+b],.3)})
    const r=([a,b])=>[x+a,z+b],A=[[-1.75,-1.75],[1.75,-1.75],[1.75,1.75],[-1.75,1.75]].map(r);loose('#6f675d',TILES,()=>{for(let i=0;i<4;i++){const q=A[i],s=A[(i+1)%4],b=([u,v],t)=>[x+(u-x)*t,z+(v-z)*t];o.up(at(q,y+1.95),at(s,y+1.95),at(b(s,.62),y+2.8),at(b(q,.62),y+2.8));o.up(at(b(q,.62),y+2.8),at(b(s,.62),y+2.8),[x,y+5,z])}k.lid(A,y+1.95,[],true)});loose('#7f97a5',PLAIN,()=>k.cone(x,z,.16,.05,y+4.9,y+5.6,7))
  })
  k.using(story(['Engine on the wall','Maschine auf der Mauer'],['A small stone thrower stands on the corner of the ring wall.','Auf der Ecke der Ringmauer steht eine kleine Steinschleuder.']),()=>loose(BEAM,WOOD,()=>{const [x,z]=[-15.8,-28.2],y=10;for(const [a,b] of [[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]])k.beam([x+a,y,z+b],[x+a*.7,y+2.6,z+b*.7],.2);for(const b of [-.6,.6])k.beam([x-.8,y+2.6,z+b],[x+.8,y+2.6,z+b],.2);k.beam([x-.7,y+1.6,z],[x+1.3,y+6.6,z+.6],.16);k.beam([x-.6,y+2.5,z-.7],[x-.6,y+2.5,z+.7],.16)}));void flue;void p
}

function wing(k,m,o,{cross,flue,cliff,spot,ragged}){
  const {loose,block}=m,out=face(WING[2],WING[3]),yard=face(WING[0],WING[1]),gable=face(WING[3],WING[0])
  k.using({...story(['East wing','Ostflügel'],['The long house of the lords on the edge of the rock, under a roof of heavy stone slabs. It is part of the museum of medieval warfare that opened in 1985.','Das lange Wohnhaus der Burgherren am Rand des Felsens, unter einem Dach aus schweren Steinplatten. Es gehört zum Museum für mittelalterliche Kriegskunst, das 1985 eröffnet wurde.']),ink:GOLD},()=>{
    const open=[...[[2.2,8.9],[2.2,5.6],[6.3,8.4],[9.4,9.4],[9.4,5.6],[13.6,9],[13.6,5.8],[16.9,8.6]].flatMap(([u,y])=>cross(out,u,y,1.05,1.75,{n:u%2?2:1})),...[4,7.6,11.6].map(u=>[out.at(u),10.3,'rect',.5,.6,.4,'dark']),[out.at(14.2),2.6,'round',.9,1.4,.5,'dark'],[out.at(5.2),2.4,'slit',.25,1.2,.4],
      ...[2.4,5.6,8.8,12].flatMap(u=>cross(yard,u,8.1,1.15,1.8)),...[2.4,8.8].flatMap(u=>cross(yard,u,4.1,1.15,1.7)),[yard.at(5.6),.75,'round',1.3,2.5,.5,'door'],[yard.at(12.2),.75,'rect',1,2.1,.4,'door'],...cross(gable,4,10.6,.9,1,{n:1,cross:[]})]
    k.using({ink:GOLD,kind:RUBBLE},()=>k.solid(pos(WING),-13,11.9,{openings:open}))
    const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],r=mid(WING[3],WING[0],.5),s=mid(WING[1],WING[2],.5);o.hip(WING,r,s,11.9,15.4,{ink:LAUZES,kind:TILES,over:.35,gables:[1,1],ridge:LAUZE})
    k.using({ink:GOLD,kind:RUBBLE},()=>{for(const [a,b,c] of [[WING[3],WING[0],r],[WING[1],WING[2],s]]){const A=at(a,11.8),B=at(b,11.8),C=at(c,15.3);k.tri(A,B,C,[[0,0],[7,0],[3.5,4]]);k.tri(B,A,C,[[7,0],[0,0],[3.5,4]])}for(const [u,y] of [[1.2,16.2],[8.6,16],[14.8,15.8]])flue(yard,u,-3.5,1.5,.8,13.5,y)})
    // Buttresses of different height and a latrine on corbels
    k.using({ink:STONE,kind:RUBBLE},()=>{for(const [u,w,y,q] of [[4.1,1.2,7.6,1],[7.9,1.3,8.6,1.1],[11.3,1.6,9.9,1],[15.6,1.1,6,.8]])block(out,u-w/2,u+w/2,-13,y,.55,-.1,q+.4)})
    loose('#8f866f',PLAIN,()=>{for(let i=0;i<4;i++)block(out,12.6+i*.6,12.85+i*.6,4.4,5,.75,-.1,.1)})
    // Long banners in red and blue
    for(const [u,y,ink] of [[2.2,4.4,'#a8332c'],[9.4,4.4,'#34508c'],[17,3.6,'#a8332c']]){loose(ink,CLOTH,()=>{k.quad(spot(out,u-.45,y-4.6,.2),spot(out,u+.45,y-4.6,.2),spot(out,u+.45,y,.2),spot(out,u-.45,y,.2));for(const s of [-1,1])k.polygon([spot(out,u,y-4.6,.2),spot(out,u+.45*s,y-4.6,.2),spot(out,u+.45*s,y-5.3,.2)].slice()[s>0?'slice':'reverse']())});loose('#d8b04a',PLAIN,()=>{for(let i=0;i<3;i++)k.quad(spot(out,u-.2,y-1.6-i*.75,.22),spot(out,u+.22,y-1.6-i*.75,.22),spot(out,u+.22,y-1.3-i*.75,.22),spot(out,u-.2,y-1.3-i*.75,.22))})}
    ragged([[9.2,-6.8,12.6],[10.8,-3,11],[12,.4,11.3]],1,{ink:GOLD,rag:.35,windows:[[10.4,-4,7.8,1,1.7,'rect','dark']],foot:-13})
  })
  const inks=['#aaa18e','#99917f','#b5ab95','#8c8574','#7d8258'];cliff([[-3.6,-32.4],[-2,-31.4],[1,-24.4],[9.4,-6.8],[12.2,.2]],-4.4,4.6,{step:1.1,ink:inks});cliff([[12.2,.2],[13.4,2.4],[15.6,6.4],[18,10.4],[19,14],[17.8,17.8],[18.4,19.6]],1.6,5.4,{step:1.1,ink:inks})
}

function rooms(k,m,o,{ragged,bars,dark}){
  const {loose}=m,f=face(K0,K1)
  k.using({...story(['South lodgings','Südliches Wohnhaus'],['Stone crosses in the windows show how the lords lived here. After the Revolution the castle served as a quarry and the southern lodgings were pulled down; a modern roof now covers what is left.','Steinkreuze in den Fenstern zeigen, wie die Burgherren hier wohnten. Nach der Revolution diente die Burg als Steinbruch, und das südliche Wohnhaus wurde abgerissen; ein modernes Dach deckt heute den Rest.']),ink:GOLD},()=>{
    const W_=[[4.4,8.9,1.2,1.7],[4.4,5.6,1.2,1.7],[4.6,1.6,.8,1.6],[10,.9,.9,1.6]]
    ragged([[...K2,4.4],[3.6,12.2,4.5],[...K1,5.2],[1.6,10.4,9.6],[-.4,8.6,11.6],[...K0,11.9]],1.1,{ink:GOLD,rag:.6,step:.7,foot:-13,windows:W_.map(([u,y,w,h])=>[...f.at(u),y,w,h,'rect','pane',.5])})
    for(const [u,y,w,h] of W_.slice(0,2))bars(f,u,y,w,h);for(const [u,y] of [[1,-5.4],[3.6,-6.2]])dark(f,u,y,.7,.6)
    ragged([[...K3,11.3],[9.4,3.4,9.4],[6.4,6.7,10.6],[...K1,8.6]].map((q,i)=>i===3?[2.2,11.2,8.8]:q),1,{ink:GOLD,rag:.7,step:.9,foot:-4,windows:[[8.4,4.4,5.4,1,1.8,'rect'],[5,8.2,5.4,1.2,2.2,'round']]})
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(pos(grow(pos(ROOMS),-.35)),-8,11.1));const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],a=mid(ROOMS[3],ROOMS[0],.5),b=mid(ROOMS[1],ROOMS[2],.5);o.hip(ROOMS,mid(a,b,.18),mid(a,b,.86),11.2,12.7,{ink:'#a9b0af',kind:PLAIN,over:.1,ridge:'#c0c6c4'})
    // The open platform between the lodgings and the round tower
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(pos(LOWER),-15,2.9,{top:[GRAVEL,PAVING]}));loose(GRASS,EARTH,()=>k.lid(pos([[12.4,8],[15,6.8],[17.4,10.8],[18.6,14.2],[16.8,14.4]]),2.96))
    ragged([[12,.4,8],[13.2,2.5,4.6],[15.4,6.5,3.8],[17.8,10.5,3.3],[18.8,14,3.2],[17.4,17.6,2.9],[15,19.6,3.2]],.7,{ink:STONE,rag:.4,foot:-15});ragged([[17.2,14.6,4.2],[11.4,9.4,4.6]],.8,{ink:STONE,rag:.5,foot:2})
  });void loose
}

function tower(k,m,o,{ragged,port,spot},p){
  const {loose}=m,[x,z,r]=TOWER
  k.using({...story(['Artillery tower','Geschützturm'],['Built in 1520 against guns, with walls up to five metres thick and three floors for cannon above the ground floor. The top was pulled down after the Revolution.','1520 gegen Geschütze gebaut, mit bis zu fünf Meter dicken Mauern und drei Geschützböden über dem Erdgeschoss. Der oberste Teil wurde nach der Revolution abgetragen.']),ink:GOLD},()=>{
    const flats=[[122,3.2],[205,1.8],[240,1.8],[290,1.8]],ring=pos(drum(x,z,r,flats,48)),F=b=>{const w=flats.find(q=>q[0]===b)[1];return [side(x,z,r*Math.cos(Math.asin(w/2/r)),b,w),w/2]},[g,u]=F(122)
    k.using({ink:GOLD,kind:ASHLAR},()=>k.solid(ring,-13,3,{openings:o.cross(g,u,-1.6,2.1,3,{n:2,cross:[.62],panes:4,rim:.28}),centre:[x,z],top:[GRAVEL,PAVING]}));k.using({ink:STONE,kind:ASHLAR},()=>k.solid(round(x,z,r,48),-20,-12.95,{out:.55}));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.14,r+.02,-13,-12.7,48))
    const bow=(a,b,top)=>Array.from({length:Math.round((b-a)/7.5)+1},(_,i,{length:n}={length:Math.round((b-a)/7.5)+1})=>{const t=(a+(b-a)*i/(n-1));return [x+r*Math.sin(t/57.2958),z-r*Math.cos(t/57.2958),top(t)]})
    ragged(bow(150,352,t=>t<165?6.2:t>335?4.8:7.1),1.7,{ink:GOLD,kind:ASHLAR,rag:.28,foot:2.8});ragged(bow(72,148,t=>t<100?3.8:4.8),1.4,{ink:GOLD,kind:ASHLAR,rag:.35,foot:2.8})
    for(const b of [205,240,290]){const [f,c]=F(b);port(f,c,b===240?-9.2:-8.8,1.5,.5)}for(const [b,y] of [[225,1.4],[262,-2.6],[312,.4],[150,-5.8],[98,-8]]){const f=side(x,z,r,b,1.2);loose('#38312a',DARK,()=>k.quad(spot(f,.48,y,.03),spot(f,.72,y,.03),spot(f,.72,y+1,.03),spot(f,.48,y+1,.03)))}
  })
  p.banner(x-4.6,z+3.4,6.6,{h:5.4,wide:2.8,high:1.2,ink:'#3b5a96',mark:'disc',markInk:'#d6b24a',turn:80})
  k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(pos([[14.6,19.4],[18.2,18.4],[19,21],[18.6,25],[13.6,24.6]]),-22,-7.4,{top:['#a8a08e',PAVING]});ragged([[18.8,20.6,-4.6],[18.6,25,-6.4],[13.8,24.8,-5.6]],.6,{ink:STONE,rag:.6,foot:-22})})
}

function barbican(k,m,o,{ragged,port,dark}){
  const {loose}=m
  k.using({...story(['Barbican','Barbakane'],['After the Hundred Years’ War this outwork with slots for cannon was put before the gate.','Nach dem Hundertjährigen Krieg wurde dieses Vorwerk mit Schießscharten für Kanonen vor das Tor gesetzt.']),ink:GREY},()=>{
    const B=[[-22.4,-8.2],[-26.3,-7],[-28.4,-8],[-29.8,-9.8],[-30.5,-12],[-30.4,-14.6],[-24.9,-16.5],[-22.4,-16.2]],bow=[[-22,-7.8],[-24.4,-7.1],[-26.6,-7.2],[-28.5,-8.2],[-29.9,-9.9],[-30.6,-12.2],[-30.5,-14.7]]
    k.using({ink:GREY,kind:RUBBLE},()=>k.solid(pos(B),-14,.4,{out:.35,top:[GRASS,EARTH]}));ragged([...bow,[-24.9,-16.6],[-22.3,-16.3]].map(q=>[...q,1.2]),.9,{ink:GREY,rag:.2,foot:.2})
    ragged([[-22.3,-15.4,1.1],[-21.3,-19.8,1.2],[-17.4,-20.2,1.4]],1.1,{ink:GREY,rag:.2,windows:[[-19.4,-20,-3.9,1,2.1,'rect']]})
    ragged([[-13.8,1.4,.4],[-16.8,-1.2,.3],[-19.8,-5.2,.5],[-21.6,-8.2,.7]],1.5,{ink:STONE,rag:.2});const s=face([-21.6,-8.2],[-13.8,1.4]);dark(s,4,-1.8,.35,.35)
    for(const [i,u] of [[1,1.1],[3,1.1],[5,1.2]]){const f=face(bow[i+1],bow[i]);for(const a of [-.62,.62])port(f,f.long/2+a,-3.6,.75,.4);void u}
    const g=face([-30.5,-14.7],[-24.9,-16.6]);void g;const a=face([-24.9,-16.6],[-30.5,-14.7]);port(a,3.6,-2.8,1.4,.4);dark(a,1.2,-6.8,1,2.2)
  })
  k.using({...story(['Gate to the village','Tor zum Dorf'],['A sloping wall runs down from the foot of the keep to an arch and a low round tower with slots for guns.','Eine schräge Mauer läuft vom Fuß des Bergfrieds hinab zu einem Torbogen und einem niedrigen Rundturm mit Geschützscharten.']),ink:STONE},()=>{
    ragged([[-12.2,-1.2,2.2],[-14.4,.8,-.4],[-16.2,2.5,-3.4],[-17.9,4,-6.3],[-19.2,5.2,-7],[-22.4,8.2,-7.2]],1.3,{ink:STONE,rag:.12,step:.8,windows:[[-19.9,5.9,-12.3,2.1,3.3,'round']]})
    const [x,z,r]=TURRET;k.using({ink:GREY,kind:RUBBLE},()=>k.solid(round(x,z,r,32),-20,-9,{out:.4,top:[GRASS,EARTH]}));ragged(Array.from({length:25},(_,i)=>{const t=(125+i*10.6)/57.2958;return [x+r*Math.sin(t),z-r*Math.cos(t),-7.3]}),.9,{ink:GREY,rag:.2,foot:-9.2})
    for(const b of [200,255])port(side(x,z,r+.16,b,1.6),.8,-12.4,1.2,.42)
  });void loose
}

function lower(k,m,o,{ragged,port,tent,cross},p){
  const {loose}=m
  k.using({...story(['Lower wall','Untere Mauer'],['The wall of the lower bailey bulges out in half-round towers with slots for cannon.','Die Mauer der Vorburg springt in halbrunden Türmen mit Schießscharten für Kanonen vor.']),ink:GREY},()=>{
    const L=[[-29.2,5.4,-11.6],[-33,3,-11.4],[-37,.4,-11.5],[-40,-4.6,-11.7],[-41.8,-6.4,-11.8],[-45,-6.5,-12],[-48.4,-8.4,-11.8],[-50.3,-12,-11.2],[-50.4,-16.3,-8.6],[-58,-19.1,-5.6],[-67.8,-22.8,-4.6]];ragged(L,1.4,{ink:GREY,rag:.3,sink:4});for(const [i,y] of [[1,-13.4],[3,-13.6],[5,-13.8],[6,-13.7]]){const f=face(L[i+1],L[i]);port(f,f.long/2,y,1.1,.4)}
    ragged([[-7.6,20.8,-13.7],[-14,15.8,-13],[-21.9,9.8,-10.6]],.9,{ink:GREY,rag:.2,sink:4});ragged([[6,28.6,-15.2],[-4,29,-15.6],[-16,27.2,-16],[-23.4,24.8,-16.4]],.5,{ink:STONE,rag:.12})
  })
  k.using({...story(['Square tower','Viereckturm'],['A slim tower with a steep roof of stone slabs stands apart at the western end of the lower wall.','Ein schlanker Turm mit steilem Dach aus Steinplatten steht für sich am westlichen Ende der unteren Mauer.']),ink:STONE},()=>{
    const A=[-77.6,-19.9],B=[-70.4,-17.7],C=[-68,-25.6],D_=[-75.2,-27.9],s=face(A,B),e=face(B,C),open=[-6.4,-1.2,3.6].flatMap(y=>cross(e,4.4,y,.95,1.6,{n:1,cross:[.6]})).concat([[s.at(3.6),2.4,'slit',.24,1.2,.4],[s.at(3.8),-6,'slit',.24,1.2,.4]])
    k.using({ink:GOLD,kind:RUBBLE},()=>k.solid(pos([A,B,C,D_]),-19,6.5,{openings:open}));for(const [f,u] of [[s,.02],[s,s.long-.02],[e,.02],[e,e.long-.02]])m.quoins(f,u,-14,6.3,{ink:TRIM,w:.7,h:.45,out:.03});const c=[(A[0]+C[0])/2,(A[1]+C[1])/2],q=[c[0]-.9,c[1]-.28],w=[c[0]+.9,c[1]+.28];tent([A,B,C,D_],6.6,q,w,13.6,{over:.35,knee:.13,squeeze:.8,posts:false});loose('#8d897f',PLAIN,()=>{for(const g of [q,w]){k.cone(g[0],g[1],.2,.12,13.3,14,7);k.cone(g[0],g[1],.24,.04,14,14.7,7)}})
  })
  k.using({...story(['Garden','Garten'],['A small kitchen garden lies between the square tower and the bastion.','Zwischen dem Viereckturm und der Bastion liegt ein kleiner Küchengarten.']),ink:STONE},()=>{
    ragged([[-71.2,-27.4,1.6],[-72.6,-35,2.6],[-69.4,-42.4,3.4],[-62,-45.4,4.2],[-54.6,-46.6,6]],1.2,{ink:STONE,rag:.4,windows:[[-65.6,-44,-4.2,3,3.8,'round','dark',1]]})
    ragged([[-41.4,-39.6,-3],[-48.4,-30.2,-2.4],[-60.6,-35.8,-2.6]],.6,{ink:STONE,rag:.15});loose('#6d7f45',LEAVES,()=>{k.beam([-66,-3.9,-27.4],[-54.2,-4.6,-22.8],1,1.1);k.beam([-60,-2,-35],[-49,-2,-30.4],.8,.9)})
    for(const [x,z] of [[-55.4,-40],[-52,-38.4],[-54.2,-37],[-50.8,-35.4]])loose(BEAM,WOOD,()=>{const q=pos([[x-1.4,z-1.1],[x+1.2,z-.1],[x+.6,z+.9],[x-2,z-.1]]);k.solid(q,-4,-1.9,{top:['#6d7f45',LEAVES]})})
    loose(OAK,WOOD,()=>{for(let i=0;i<12;i++)k.beam([-61.6+i*.12,-4.6+i*.62,-37.6-i*.5],[-60.4+i*.12,-4.6+i*.62,-37.2-i*.5],.5,.08);for(const a of [-61.7,-60.3])k.beam([a,-3.8,-37.4],[a+1.4,3.2,-43.4],.1)})
  })
  p.tree(-26.2,-45,{h:8.5,kind:'round',ink:'#6f8a44'});p.tree(-21.4,-39.8,{h:9.5,kind:'round',ink:'#66823e'});p.tree(-50.6,-37.8,{h:5.5,kind:'round',ink:'#6f8a44'});p.tree(-31,-27,{h:3.6,kind:'bush',ink:'#6d7f45'});p.tree(1.2,16.6,{h:9,kind:'fir',ink:'#3e5a36'})
}

function bastion(k,m,o,{ragged,cliff,dark},p){
  const {loose}=m
  k.using({...story(['Bastion','Bastion'],['Full-size copies of siege engines stand on this platform. The great trebuchet threw stone balls of more than 100 kilograms, but only one or two in an hour.','Auf dieser Plattform stehen Nachbauten von Belagerungsmaschinen in voller Größe. Die große Blide warf Steinkugeln von über 100 Kilogramm, aber nur eine oder zwei in der Stunde.']),ink:STONE},()=>{
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(pos(BASTION),-8,6,{top:[GRAVEL,PAVING]}));ragged([[-41,-76.8,8.4],[-36.6,-85.2,9],[-33,-82.2,8.8],[-28,-72.2,8.6],[-23,-62.3,8.2],[-34,-51.2,6.9],[-45,-39.9,6.9],[-55,-46.5,6.9]],1.1,{ink:STONE,rag:.25})
    ragged([[-22.3,-64.5,-.8],[-17,-57,-1.1],[-13.2,-50.6,-1.1],[-10.6,-50.2,-1],[-9.2,-48.6,-1],[-9.6,-46,-1],[-10.8,-44.8,-1.1],[-6.6,-40,-1.1],[-3.4,-32.4,-1.1]],.6,{ink:STONE,rag:.12,sink:5});const f=face([-45,-39.9],[-23,-62.3]);for(const u of [6,14,24])dark(f,u,1.6,.4,.4)
    // Sheds at the foot of the wall
    k.using({ink:'#9d8f78',kind:WOOD},()=>k.solid(pos([[-29.8,-54.2],[-26.3,-57.9],[-24,-55.8],[-27.5,-52]]),-4,.2));k.using({ink:LAUZES,kind:TILES},()=>o.up([-30.2,1.5,-54.2],[-26.2,1.5,-58.4],[-23.6,.2,-55.8],[-27.5,.2,-51.6]))
  })
  k.using(story(['Trebuchet','Blide'],['A long arm with a heavy counterweight. When it was let go, a sling at the end of the arm hurled the stone.','Ein langer Arm mit schwerem Gegengewicht. Ließ man ihn los, schleuderte eine Schlinge an seinem Ende den Stein.']),()=>{p.trebuchet(-43,-50,132,{size:.95,arm:.55});p.trebuchet(-36,-56.4,122,{size:.85,arm:.62})})
  k.using(story(['Perrière and mangonel','Zugschleuder und Mangonel'],['Smaller stone throwers. Men or women pulled on the ropes of the perrière.','Kleinere Steinschleudern. An den Seilen der Zugschleuder zogen Männer oder Frauen.']),()=>{p.trebuchet(-29.6,-61.6,40,{size:.5,arm:.8});p.trebuchet(-51.4,1.4,60,{size:.42,arm:.3});p.trebuchet(-22.6,15,110,{size:.36,arm:.3})})
  // A shield on wheels and a gun behind it
  loose(BEAM,WOOD,()=>{const q=(a,b,y)=>[-36.2+a*.45-b*.89,y,-72+a*.89+b*.45];for(const s of [-1.3,1.3]){k.beam(q(-2.4,s,6.4),q(2.4,s,6.4),.3);for(const a of [-2,0,2])k.beam(q(a,s,6.2),q(a,s,8),.2)}o.up(q(-2.7,-1.7,7.9),q(2.7,-1.7,7.9),q(2.7,0,9.3),q(-2.7,0,9.3));o.up(q(-2.7,1.7,7.9),q(2.7,1.7,7.9),q(2.7,0,9.3),q(-2.7,0,9.3))});loose('#4a4a48',PLAIN,()=>k.beam([-34.6,6.9,-69],[-33.2,7.3,-66.4],.5))
  void cliff;void chance;void arc
}

export const castle=surveyed({
  id:'castelnaud',name:['Château de Castelnaud','Burg Castelnaud'],place:['Castelnaud-la-Chapelle, Dordogne','Castelnaud-la-Chapelle, Dordogne'],spot:[1.14852,44.81575],zero:180,survey:250,office:'fr',woods:[250,.12],park:210,reach:250,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf(BARE),level:[[COURT,.6],[[[-54,-47],[-45,-41],[-24,-62],[-33,-81],[-37,-83],[-42,-76],[-51,-69],[-54,-60]],5.8]],
  look:{loose:true,wall:['#dccba6',6],trim:'#e6dabc',eaves:0,finial:0,windows:{wide:.85,high:1.3,every:3.8,story:2.9},chimneys:false,parts:[],paintRoof:(x,y,z)=>{const t=Math.sin(x*.31+z*.17)+Math.sin(z*.23-x*.11);return [t>1.1?'#b9765b':t>.2?'#8f6a58':t>-.8?'#7f6759':'#a3735c',TILES]}},
  soil:{uGrass:'#5d7640',uDry:'#7d8d50',uSoil:'#7b6d54',uRock:'#a39d8d',uTree:'#3a5230',uPath:'#cdbb98'},
  home:[[-8,5,0],212,6,114],mini:{view:[[-14,0,-8],222,16,140],foot:-40},
  sights:[[['Village side','Dorfseite'],[-4,4,4],208,3,70],[['Keep','Bergfried'],[-6,14,-2],236,4,42],[['Rock above the valley','Felsen über dem Tal'],[6,2,2],118,3,80],[['Upper court','Oberer Hof'],[-6,6,-14],322,34,42],[['Siege engines','Belagerungsmaschinen'],[-39,8,-58],150,22,46],[['From above','Von oben'],[-20,0,-20],205,52,190]],
  more,
  about:['Places and heights of the walls, towers and roofs come from the laser survey of France and the aerial picture. Windows, doors, balconies, corbels and the wooden engines are drawn by hand after photographs and simplified. The feet of the walls under trees, the sides of the inner court that no photograph shows, the small outworks and the rock face are estimated. The roofs of the village come from the survey, its windows follow a rule. The rooms of the museum are not shown.','Lage und Höhe der Mauern, Türme und Dächer stammen aus der Laservermessung Frankreichs und dem Luftbild. Fenster, Türen, Balkone, Kragsteine und die hölzernen Maschinen sind von Hand nach Fotos gezeichnet und vereinfacht. Geschätzt sind die Mauerfüße unter Bäumen, die Seiten des Innenhofs, die kein Foto zeigt, die kleinen Vorwerke und die Felswand. Die Dächer des Dorfes stammen aus der Vermessung, seine Fenster folgen einer Regel. Die Räume des Museums sind nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The restored castle with its keep, the round tower for guns and the engines on the bastion, above the village and the Dordogne.','Die instand gesetzte Burg mit Bergfried, rundem Geschützturm und den Maschinen auf der Bastion, über dem Dorf und der Dordogne.']]],
  story:[['In the early 13th century the castle belonged to Bernard de Casnac, a vassal of the Count of Toulouse. Simon de Montfort took it in 1214, Casnac won it back, and in 1215 it was burned on the order of the Archbishop of Bordeaux. The keep and the ring wall were built after 1259.','Im frühen 13. Jahrhundert gehörte die Burg Bernard de Casnac, einem Vasallen des Grafen von Toulouse. Simon de Montfort nahm sie 1214 ein, Casnac gewann sie zurück, und 1215 wurde sie auf Befehl des Erzbischofs von Bordeaux niedergebrannt. Bergfried und Ringmauer entstanden nach 1259.'],
    ['In the Hundred Years’ War the lords of Castelnaud, the Caumont family, stood on the side of the English. In 1442 an army of the French king besieged the castle for three weeks, until its captain gave it up for 400 gold coins. Later came the barbican and, in 1520, the round tower for cannon.','Im Hundertjährigen Krieg standen die Herren von Castelnaud, die Familie Caumont, auf der Seite der Engländer. 1442 belagerte ein Heer des französischen Königs die Burg drei Wochen lang, bis ihr Hauptmann sie für 400 Goldstücke übergab. Später kamen die Barbakane und 1520 der runde Turm für Kanonen dazu.'],
    ['After the Revolution the empty castle served as a quarry; in 1832 stones from it went into a slipway on the river. The Rossillon family bought the ruin in 1965 and had it restored. Since 1985 it has been a museum of medieval warfare.','Nach der Revolution diente die leere Burg als Steinbruch; 1832 wurden ihre Steine für eine Rampe am Fluss verwendet. Die Familie Rossillon kaufte die Ruine 1965 und ließ sie instand setzen. Seit 1985 ist sie ein Museum für mittelalterliche Kriegskunst.']],
  bare:BARE,
  sources:[['Château de Castelnaud: the history','https://castelnaud.com/the-history/?lang=en'],['Château de Castelnaud: visitor guide (PDF)','https://castelnaud.com/wp-content/uploads/2022/01/Guide-Castelnaud-GB-2020.pdf']]
})
