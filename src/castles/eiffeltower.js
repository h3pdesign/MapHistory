import {at as put,CLOTH,frame,GLASS,IRON,PAVING,PLAIN,PLASTER,rect} from './kit.js'
import {props} from './props.js'
import {surveyed} from './survey.js'

// The Eiffel Tower. Its own axes: a towards the École militaire, b to the right of it, so towards Grenelle, in metres from the middle;
// y are the heights above the ground that Eiffel gives (level 33.5 m above the sea). Outline: the laser survey of IGN, checked with the
// figures in Eiffel's "La Tour Eiffel en 1900" (inclination, 101.4 m between the piers, 15 m and 10.41 m wide, 31.70 m and 10 m above).
// Levels of the panels: its figure 6 and photographs of 1889 and 1890 in the Library of Congress.
const AXES=frame(0,0,134.47),{sin,cos,hypot,abs,min,max,round,PI}=Math
/** Half the width of the tower at its outer edge. */
const EDGE=[[3,58.2],[50.3,34.9],[57.6,31.7],[62.8,30],[65.7,29],[68.9,28],[72.4,27],[75.8,26],[79.5,25],[83.2,24],[87,23],[90.8,22],[94.8,21],[101.7,19.2],[105.7,18.2],[112,16.7],[117,15.7],[124.9,15],[131.6,14],[140,13],[149.9,12],[161.5,11],[174.2,10],[191.8,9],[212,8],[238,6.8],[262,5.6],[276.1,5]]
const mix=(a,b,t)=>a+(b-a)*t,table=list=>y=>{let i=1;while(i<list.length-1&&y>list[i][0])i++;const [p,q]=[list[i-1],list[i]];return mix(p[1],q[1],(y-p[0])/(q[0]-p[0]))}
export const edge=table(EDGE)
/** Where the inner posts of a face stand: the piers grow narrower and meet in the middle of the face. */
const INNER=table([[3,43.2],[50.3,19.9],[57.6,17.4],[68.9,14.9],[80,12.2],[91,9.9],[101.7,7.8],[112,6.1],[117,5.5],[173.3,0],[300,0]])
const LOW=[5.7,17,28.1,39],MIDDLE=[57.6,68.9,80,91,101.7],HIGH=[115.7,127.5,139.6,150.7,162.2,173.3,184.4,195,205.4,214.9,224.4,233.3,241.7,249.6,257,263.8,269.6]
const NAMES=[
  'CAUCHY BELGRAND REGNAULT FRESNEL DE_PRONY VICAT EBELMEN COULOMB POINSOT FOUCAULT DELAUNAY MORIN HAUY COMBES THENARD ARAGO POISSON MONGE',
  'JAMIN GAY-LUSSAC FIZEAU SCHNEIDER LE_CHATELIER BERTHIER BARRAL DE_DION GOUIN JOUSSELIN BROCA BECQUEREL CORIOLIS CAIL TRIGER GIFFARD PERRIER STURM',
  'SEGUIN LALANDE TRESCA PONCELET BRESSE LAGRANGE BELANGER CUVIER LAPLACE DULONG CHASLES LAVOISIER AMPERE CHEVREUL FLACHAT NAVIER LEGENDRE CHAPTAL',
  'PETIET DAGUERRE WURTZ LE_VERRIER PERDONNET DELAMBRE MALUS BREGUET POLONCEAU DUMAS CLAPEYRON BORDA FOURIER BICHAT SAUVAGE PELOUZE CARNOT LAME'].map(s=>s.split(' ').map(n=>n.replace('_',' ')))
/** Letters as strokes over a square of 4 x 6: pairs of figures are places, a space lifts the pen. */
const PEN={A:'002640 1232',B:'00063645343303 3342413000',C:'4536160501103041',D:'00062645412000',E:'40000646 0333',F:'000646 0333',G:'45361605011030414323',H:'0006 4046 0343',I:'2026',J:'36311001',K:'0006 4603 1440',L:'060040',M:'0006234640',N:'00064046',O:'100105163645413010',P:'00063645343303',Q:'100105163645413010 2240',R:'00063645343303 2340',S:'011030414233130405163645',T:'2026 0646',U:'060110304146',V:'062046',W:'0610233046',X:'0046 0640',Y:'0623 4623 2320',Z:'06460040','-':'1333',' ':''}

/**
 * The tower. light: for a view from afar, as in Paris in 3D: bars without lacing, no names, stairs and railings.
 * from and to: its years, 1888 with the piers up to the second platform, then the tower of 1889, and that of today since 1937.
 */
export function tower(k,{light=false}={}){
  const P=(i,u,y,d)=>{const n=[[1,0],[0,1],[-1,0],[0,-1]][i],[x,z]=put(AXES,d*n[0]+u*n[1],d*n[1]-u*n[0]);return [x,y,z]}
  const four=draw=>{for(let i=0;i<4;i++)draw(i)},both=draw=>{draw(-1);draw(1)}
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=hypot(...v)||1;return v.map(c=>c/l)},go=(p,s,m,t=[0,0,0],n=0)=>p.map((c,i)=>c+s[i]*m+t[i]*n),part=(p,q,t)=>p.map((c,i)=>mix(c,q[i],t))
  /** A bar without its ends: w across, on the plane with the normal N, and h deep. */
  const bar=(p,q,N,w,h=w)=>{const s=unit(cross(N,sub(q,p))),n=unit(cross(sub(q,p),s)),c=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const e=c[i],g=c[(i+1)%4],o=(v,[a,b])=>go(v,s,a*w/2,n,b*h/2);k.quad(o(p,g),o(p,e),o(q,e),o(q,g))}}
  /** A flat strip seen from both sides. */
  const strip=(p,q,N,w)=>{const s=unit(cross(N,sub(q,p))),v=[go(p,s,-w/2),go(p,s,w/2),go(q,s,w/2),go(q,s,-w/2)];k.quad(...v);k.quad(...v.reverse())}
  /** A beam of two rails with bars crossing between them. */
  const truss=(p,q,N,w=.85,r=.2)=>{
    if(light)return bar(p,q,N,w*.5,.3)
    const l=hypot(...sub(q,p)),s=unit(cross(N,sub(q,p))),e=w/2-r/2,n=max(2,round(l/w/1.3))
    both(m=>bar(go(p,s,m*e),go(q,s,m*e),N,r,.34));for(let i=0;i<n;i++){const m=i%2?1:-1;strip(go(part(p,q,i/n),s,m*e),go(part(p,q,(i+1)/n),s,-m*e),N,.11)}
  }
  /** One side of a pier between two heights: rays from the middle to all corners and sides, as on the tower. */
  const panel=(i,left,right,d,y0,y1,{post=true,w=.85}={})=>{
    const q=(t,y)=>P(i,mix(left(y),right(y),t),y,d(y)),N=unit(cross(sub(q(1,y0),q(0,y0)),sub(q(0,y1),q(0,y0)))),m=(y0+y1)/2
    truss(q(0,y0),q(1,y1),N,w);truss(q(1,y0),q(0,y1),N,w);truss(q(0,y1),q(1,y1),N,w)
    if(post){truss(q(.5,y0),q(.5,y1),N,w*.8);truss(q(0,m),q(1,m),N,w*.7)}
  }
  /** A girder with a net of bars: step metres apart, each running over `run` steps, posts at every step if wished. */
  const net=(i,left,right,d,y0,y1,{step=3.85,run=2,w=.3,posts=true,rail=.55}={})=>{
    const q=(u,y)=>P(i,u,y,d(y)),N=unit(cross(sub(q(1,y0),q(0,y0)),sub(q(0,y1),q(0,y0))));for(const y of [y0,y1])bar(q(left(y),y),q(right(y),y),N,rail,.6)
    const a=min(left(y0),left(y1)),b=max(right(y0),right(y1)),n=max(1,round((b-a)/step)),e=(b-a)/n
    const line=(u0,u1)=>{let t0=0,t1=1;for(const [f,s] of [[left,1],[right,-1]]){const g0=(u0-f(y0))*s,g1=(u1-f(y1))*s;if(g0<0&&g1<0)return;if(g0<0)t0=max(t0,g0/(g0-g1));if(g1<0)t1=min(t1,g0/(g0-g1))}if(t1-t0>.06)bar(q(mix(u0,u1,t0),mix(y0,y1,t0)),q(mix(u0,u1,t1),mix(y0,y1,t1)),N,w,.16)}
    for(let j=-run;j<=n;j++){line(a+j*e,a+(j+run)*e);line(a+(j+run)*e,a+j*e);if(posts&&j>0&&j<n)line(a+j*e,a+j*e)}
  }
  /** A post along the tower, square, its outer side at u and d. */
  const post=(i,u,d,ys,size)=>{
    const c=ys.map(y=>{const s=size(y),a=u(y),b=d(y);return [[a,b],[a-s*Math.sign(a||1),b],[a-s*Math.sign(a||1),b-s],[a,b-s]].map(([p,q])=>P(i,p,y,q))})
    for(let j=1;j<c.length;j++)for(let e=0;e<4;e++){const f=(e+1)%4,v=[c[j-1][e],c[j-1][f],c[j][f],c[j][e]];k.quad(...u(ys[0])>0?v:v.reverse())}
  }
  const square=(r,cut=0)=>cut?[[r,-r+cut],[r,r-cut],[r-cut,r],[-r+cut,r],[-r,r-cut],[-r,-r+cut],[-r+cut,-r],[r-cut,-r]].map(q=>put(AXES,...q)):rect(AXES,2*r,2*r)
  const slab=(r,y0,y1,hole,o={})=>k.solid(square(r,o.cut),y0,y1,{...hole?{holes:[square(hole)]}:{},...o})
  const steel=(ink,span,draw)=>k.using({ink,kind:IRON,loose:'roof',span},draw)
  const thick=y=>mix(1,.55,min(1,y/200)),minus=f=>y=>-f(y)

  const piers=()=>four(i=>{
    const low=[3,17,28.1,39,50.3,57.6]
    post(i,edge,edge,low,thick);post(i,INNER,INNER,low,thick);both(s=>post(i,s>0?INNER:minus(INNER),edge,low,thick))
    both(s=>{
      const [l,r]=s>0?[INNER,edge]:[minus(edge),minus(INNER)]
      for(let j=1;j<LOW.length;j++){panel(i,l,r,edge,LOW[j-1],LOW[j]);panel(i,l,r,INNER,LOW[j-1],LOW[j])}
      panel(i,l,r,INNER,39,50.3);net(i,l,r,edge,39.7,43,{step:1.9,w:.2,posts:false,rail:.4})
      const q=(f,y)=>P(i,f(y),y,edge(y));truss(q(l,5.7),q(r,5.7),P(i,0,0,1),.85)
    })
    net(i,minus(edge),edge,edge,43.8,50.3);net(i,minus(INNER),INNER,INNER,43.8,50.3);net(i,minus(INNER),INNER,INNER,51,56.8);arch(i)
  })
  /** The great arch between two piers. It carries nothing; it was added for the look. */
  function arch(i){
    const MID=2,IN=37,OUT=40.9,far=t=>{let r=OUT;while(r>IN+.25&&abs(sin(t)*r)>INNER(MID+cos(t)*r)-.3)r-=.1;return r}
    const q=(t,r,o=0)=>{const y=MID+cos(t)*r;return P(i,sin(t)*r,y,edge(y)-.1-o)},N=unit(cross(sub(q(.1,IN),q(-.1,IN)),sub(q(0,OUT),q(0,IN)))),A=1.49,n=light?20:38,T=j=>-A+2*A*j/n
    for(let j=0;j<n;j++){
      const [a,b]=[T(j),T(j+1)],[ra,rb]=[far(a),far(b)],m=(a+b)/2,rm=min(ra,rb)
      bar(q(a,IN),q(b,IN),N,.5,.7);bar(q(a,ra),q(b,rb),N,.42,.6);bar(q(a,IN,4),q(b,IN,4),N,.45,.6)
      if(light){bar(q(a,IN),q(b,rb),N,.25);continue}
      strip(q(a,IN),q(b,IN,4),q(a,IN).map((c,e)=>c-P(i,0,MID,edge(MID))[e]),.25);strip(q(b,IN),q(a,IN,4),q(a,IN).map((c,e)=>c-P(i,0,MID,edge(MID))[e]),.25)
      strip(q(a,IN),q(a,ra),N,.26)
      // A fan in every field: spokes under a small round arch.
      if(rm-IN>1.6){const h=rm-IN-.45,w=(b-a)*.4,g=(f,s)=>[m+cos(f)*w*s,IN+.25+sin(f)*h*s];for(let e=0;e<6;e++){const f=e*PI/6,f2=f+PI/6;strip(q(...g(f,1)),q(...g(f2,1)),N,.17);if(e)strip(q(...g(f,.22)),q(...g(f,.98)),N,.13)}}
    }
    if(light)return
    // Round-headed openings between the arch and the girder.
    both(s=>{for(let e=0;e<6;e++){
      const t=s*(.25+e*.083),dir=[sin(t),cos(t)],top=min((43.5-MID)/dir[1],...[(()=>{let r=OUT;while(r<60&&abs(dir[0]*r)<INNER(MID+dir[1]*r)-.9)r+=.1;return r})()]),w=1.62,h=top-OUT;if(h<1.1)continue
      const g=(a,r)=>{const u=dir[0]*r+dir[1]*a,y=MID+dir[1]*r-dir[0]*a;return P(i,u,y,edge(y)-.1)},e0=max(OUT+.1,top-w)
      both(m=>strip(g(m*w,OUT),g(m*w,e0),N,.24));for(let c=0;c<6;c++)strip(g(cos(c*PI/6)*w,e0+sin(c*PI/6)*w*.95),g(cos((c+1)*PI/6)*w,e0+sin((c+1)*PI/6)*w*.95),N,.24)
    }})
  }
  const legs=()=>{
    const ys=[57.6,62.8,68.9,75.8,80,85.5,91,96.5,101.7,107,112,115.7]
    four(i=>{
      post(i,edge,edge,ys,thick);post(i,INNER,INNER,ys,thick);both(s=>post(i,s>0?INNER:minus(INNER),edge,ys,thick))
      both(s=>{const [l,r]=s>0?[INNER,edge]:[minus(edge),minus(INNER)];for(let j=1;j<MIDDLE.length;j++){panel(i,l,r,edge,MIDDLE[j-1],MIDDLE[j],{w:.75});panel(i,l,r,INNER,MIDDLE[j-1],MIDDLE[j],{w:.75})}})
      for(const d of [edge,INNER]){net(i,minus(edge),edge,d,101.7,105.7,{step:1.55,w:.2,posts:false,rail:.5})
        // Two crosses with a post between them in each of the three fields.
        for(const [l,r] of [[minus(edge),minus(INNER)],[minus(INNER),INNER],[INNER,edge]])for(const [a,b] of [[0,.5],[.5,1]])panel(i,y=>mix(l(y),r(y),a),y=>mix(l(y),r(y),b),d,105.7,112,{post:false,w:.6})}
    })
  }
  const spire=()=>four(i=>{
    post(i,edge,edge,[115.7,...EDGE.map(e=>e[0]).filter(y=>y>116)],thick);both(s=>post(i,y=>s*max(.32,INNER(y)),edge,[115.7,140,173.3],thick))
    truss(P(i,0,173.3,edge(173.3)-.3),P(i,0,276,4.7),P(i,0,0,1),.7,.2)
    for(let j=1;j<HIGH.length;j++){const [a,b]=[HIGH[j-1],HIGH[j]],w=mix(.75,.5,j/17);both(s=>panel(i,s>0?INNER:minus(edge),s>0?edge:minus(INNER),edge,a,b,{post:false,w}));if(b<174&&INNER(b)>.8)truss(P(i,-INNER(b),b,edge(b)-.2),P(i,INNER(b),b,edge(b)-.2),P(i,0,0,1),w)}
    for(const [a,b] of [[269.6,272.4],[272.4,275]])both(s=>panel(i,s>0?()=>0:minus(edge),s>0?edge:()=>0,edge,a,b,{post:false,w:.35}))
    // The lift in the middle runs between two columns.
    if(!light)truss(P(i,-1.6,116,1.6),P(i,-1.6,276,1.6),P(i,0,0,1),.6,.16)
  })
  const railing=(r,y,h,step,cut=0)=>{const c=square(r,cut);c.forEach((p,j)=>{const q=c[(j+1)%c.length],l=hypot(q[0]-p[0],q[1]-p[1]),n=[q[1]-p[1],0,p[0]-q[0]],v=(t,e)=>[mix(p[0],q[0],t),y+e,mix(p[1],q[1],t)];bar(v(0,h),v(1,h),n,.1);if(light)return;strip(v(0,.14),v(1,.14),n,.08);strip(v(0,h*.55),v(1,h*.55),n,.06);for(let e=0;e<l;e+=step)strip(v(e/l,0),v(e/l,h),n,.06)})}
  /** The edge of a platform on brackets that swing out. */
  const brackets=(r0,r1,y0,y1,n,wide=1)=>four(i=>{for(let j=0;j<=n;j++){const t=wide*(2*j/n-1),q=(f,y)=>P(i,t*mix(r0,r1,f),y,mix(r0,r1,f)),N=sub(P(i,1,0,0),P(i,0,0,0));let last=q(0,y0);for(let e=1;e<=4;e++){const next=q((e/4)**1.7,mix(y0,y1,e/4));bar(last,next,N,.42,.3);last=next}}})
  /** The names of 72 scholars and engineers in gold, 18 on each side. */
  const names=()=>four(i=>NAMES[i].forEach((name,j)=>{
    const wide=70.3/18,h=.62,c=min(.62,(wide-.7)/name.length),N=P(i,0,0,1);let u=-35.15+wide*(j+.5)-c*name.length/2+c*.12
    for(const letter of name){for(const run of PEN[letter].split(' '))for(let e=0;e+3<run.length;e+=2){const q=o=>P(i,u+run[e+o]*c*.19,50.95+run[e+o+1]/6*h,35.33);const [a,b]=[q(0),q(2)],s=unit(cross(N,sub(b,a)));if(hypot(...sub(b,a))>.01){const v=[go(a,s,-.055),go(a,s,.055),go(b,s,.055),go(b,s,-.055)];k.quad(...v.reverse())}}u+=c}
  }))
  const firstFloor=(ink,dark)=>{
    k.using({ink:dark,kind:IRON},()=>{slab(35.25,50.5,56.5,32.6);slab(35.85,56.5,56.95,20);slab(36.1,56.95,57.6,15,{top:['#8d867b',PAVING]})});if(light)return
    k.using({ink,kind:IRON},()=>{brackets(35.3,35.95,51.9,56.4,18);four(i=>{for(const y of [50.6,51.85])bar(P(i,-35.35,y,35.35),P(i,35.35,y,35.35),P(i,0,0,1),.14,.2)})})
    k.using({ink:'#d3a94a',kind:PLAIN,loose:true},names)
  }
  /** The gallery of 1889: nine round arches on each side, each over two smaller ones. */
  const gallery=()=>four(i=>{
    const w=71/9,N=P(i,0,0,1),d=35.4,q=(u,y,o=0)=>P(i,u,y,d-o)
    for(let j=0;j<9;j++){
      const c=-35.5+w*(j+.5),r=w/2-.35,curve=(R,m,h=1)=>Array.from({length:m+1},(_,e)=>[c-cos(e/m*PI)*R,62+sin(e/m*PI)*R*h])
      for(const [R,s,o] of [[r,.5,0],[r-.75,.2,0],[r,.3,4.6]]){const l=curve(R,light?6:12);for(let e=1;e<l.length;e++)bar(q(...l[e-1],o),q(...l[e],o),N,s,.3)}
      // Vault over the promenade.
      const l=curve(r,light?4:8);for(let e=1;e<l.length;e++){const v=[q(...l[e-1]),q(...l[e]),q(...l[e],4.6),q(...l[e-1],4.6)];k.quad(...v);k.quad(...v.reverse())}
      bar(q(c-w/2,57.6),q(c-w/2,62.6),N,.5,.5)
      if(light)continue
      bar(q(c,57.6),q(c,61),N,.18);both(s=>{let last=q(c+s*r,61);for(let e=1;e<=8;e++){const next=q(c+s*r/2+s*cos(e/8*PI)*r/2,61+sin(e/8*PI)*r/2);strip(last,next,N,.22);last=next}})
      for(let e=1;e<8;e++){const f=e/8*PI;strip(q(c-cos(f)*(r-.7),62+sin(f)*(r-.7)),q(c-cos(f)*(r-1.7),62+sin(f)*(r-1.7)*.9),N,.1)}
      k.cone(...[0,2].map(e=>q(c,0)[e]),.5,.35,62+r,62+r+.7,8);k.cone(...[0,2].map(e=>q(c,0)[e]),.62,.05,62+r+.7,62+r+1.5,8)
    }
    bar(q(35.5,57.6),q(35.5,62.6),N,.5,.5)
  })
  /** The four restaurants of 1889 stood between the piers. */
  const restaurants=()=>four(i=>{
    const [wall,roof]=[['#b98a5c','#7c4a38'],['#c79f69','#6b4a3a'],['#cfb58a','#6d5a48'],['#a8744d','#84503a']][i],f=frame(...put(AXES,...[[24,0],[0,24],[-24,0],[0,-24]][i]),134.47+i*90+90)
    k.using({ink:wall,kind:PLASTER},()=>k.solid(rect(f,29,9.4),57.55,62.2));k.using({ink:roof,kind:IRON},()=>k.roof(f,29,9.4,62.15,2.6,{hip:3,over:.4,gable:{ink:wall,kind:PLASTER}}))
    if(!light)k.using({ink:'#4a4038',kind:GLASS,loose:true},()=>{for(const d of [19.27,28.73])for(let j=0;j<9;j++){const c=-12.8+j*3.2,o=d<24?-.03:.03,v=[[c-1,58.5],[c+1,58.5],[c+1,61.4],[c-1,61.4]].map(([u,y])=>P(i,u,y,d+o));k.quad(...d<24?v.reverse():v)}})
  })
  const today=ink=>{
    // First platform: a flat roof on slim posts, three glazed pavilions, the edge around the open middle in glass.
    k.using({ink,kind:IRON,loose:'roof'},()=>{slab(35.8,62.15,62.65,30.6);four(i=>{for(let j=0;j<=18;j++)bar(P(i,-35.3+j*70.6/18,57.6,35.3),P(i,-35.3+j*70.6/18,62.2,35.3),P(i,0,0,1),j%2?.14:.3);net(i,()=>-35.3,()=>35.3,()=>35.3,61.2,62.15,{step:.98,run:1,w:.09,posts:false,rail:.12})});railing(35.5,57.6,1.25,1);railing(15.2,57.6,1.9,1.9)})
    for(const i of [1,2,3]){const f=frame(...put(AXES,...[[24,0],[0,24],[-24,0],[0,-24]][i]),134.47+i*90+90);k.using({ink:'#59666c',kind:GLASS},()=>k.solid(rect(f,18.5,11),57.55,65));k.using({ink:i===1?'#7c443b':'#6a4b3c',kind:PLAIN},()=>k.solid(rect(f,19.4,12),65,65.7));k.using({ink:'#7d4b36',kind:IRON,loose:true},()=>{for(let j=0;j<=8;j++)both(s=>{const c=-9.3+j*2.32,d=24+s*5.55;bar(P(i,c,57.6,d),P(i,c,65,d),P(i,0,0,1),.16)})})}
    // Second platform with its upper terrace.
    k.using({ink:'#6b5a49',kind:IRON},()=>{k.solid(square(13.5,4),115.7,118.6);slab(18,118.6,118.95,0,{top:['#8d867b',PAVING]})});steel(ink,TODAY,()=>{railing(17.9,118.95,1.2,1);railing(20.6,115.73,1.3,.9);brackets(18.1,18.2,115.8,118.5,8)})
    if(!light)k.using({ink:'#4d565a',kind:GLASS,loose:true},()=>four(i=>{for(let j=0;j<6;j++){const c=-7.5+j*3,v=[[c-1.2,116.4],[c+1.2,116.4],[c+1.2,118.2],[c-1.2,118.2]].map(([u,y])=>P(i,u,y,13.54));k.quad(...v)}}))
    // The top: glazed deck, open deck within a cage, rings of aerials and the mast.
    steel(ink,TODAY,()=>{
      cabin(279.4);slab(8.15,279.4,279.9,0,{cut:2.4});railing(8,279.9,2.6,.7,2.4);const [a,b]=[square(8,2.4),square(6.8,2)];if(!light)a.forEach((p,j)=>{for(let e=0;e<4;e++){const q=a[(j+1)%8],r=b[j],s=b[(j+1)%8],t=e/4;strip([mix(p[0],q[0],t),282.5,mix(p[1],q[1],t)],[mix(r[0],s[0],t),285,mix(r[1],s[1],t)],[q[1]-p[1],0,p[0]-q[0]],.06)}})
      k.solid(square(4.6),279.9,284.6);slab(6.9,287.4,287.9);for(const [x,z] of square(5.6))k.cone(x,z,.22,.2,284.6,287.5,8);slab(5,284.6,285);k.cone(0,0,3.4,3.1,287.9,291.4,20);slab(3.6,291.4,291.8);railing(6.7,287.9,1.1,.9)
      four(i=>{for(let j=0;j<5;j++)k.solid(rect(frame(...[0,2].map(e=>P(i,-5+j*2.5,0,6.6)[e]),134.47+i*90),.35,.8),285.3,287.4)})
    })
    k.using({ink:'#8b7257',kind:IRON,loose:'roof'},()=>{k.cone(0,0,1.7,1.45,291.8,300,12);for(let y=293;y<299;y+=1.5)four(i=>k.solid(rect(frame(...[0,2].map(e=>P(i,0,0,1.75)[e]),134.47+i*90),.4,1.5),y,y+1.2));k.cone(0,0,.95,.85,300,311,10);for(let y=300.6;y<310.5;y+=1.15)four(i=>k.solid(rect(frame(...[0,2].map(e=>P(i,0,0,1.05)[e]),134.47+i*90),.35,.9),y,y+.95))})
    k.using({ink:'#cfcac0',kind:PLAIN,loose:'roof'},()=>{k.cone(0,0,.62,.55,311,324,10);k.cone(0,0,.16,.1,324,330,8)})
    if(!light)lamps()
  }
  const cabin=top=>{
    k.solid(square(7.75,2.4),275.5,276.3,{top:['#8d867b',PAVING]});k.using({ink:'#48525a',kind:GLASS},()=>k.solid(square(7.5,2.4),276.3,top));brackets(5.05,7.6,270.5,275.5,4,.68)
    const c=square(7.58,2.4);c.forEach((p,j)=>{const q=c[(j+1)%8],l=hypot(q[0]-p[0],q[1]-p[1]),m=max(2,round(l/1.6)),n=[q[1]-p[1],0,p[0]-q[0]];for(let e=0;e<m;e++)bar([mix(p[0],q[0],e/m),276.3,mix(p[1],q[1],e/m)],[mix(p[0],q[0],e/m),top,mix(p[1],q[1],e/m)],n,.2);for(const y of [277.4,top-.15])bar([p[0],y,p[1]],[q[0],y,q[1]],n,.22)})
  }
  /** Floodlights inside the lattice, which shine from dusk on. */
  const lamps=()=>k.using({ink:'#e8b860',kind:GLASS,loose:true},()=>four(i=>{for(const y of [...LOW,...MIDDLE,...HIGH])for(const u of y<115?[INNER(y),(INNER(y)+edge(y))/2,edge(y)]:[edge(y),INNER(y)/2])both(s=>{const v=[[-.16,0],[.16,0],[.16,.3],[-.16,.3]].map(([a,b])=>P(i,s*u+a,y+b+.45,edge(y)+.04));k.quad(...v)})}))
  /** The top of 1889: Eiffel's rooms, four arches, the lighthouse and the flag. */
  const crown=ink=>{
    cabin(280.2);slab(8.05,280.2,280.7,0,{cut:2.4});railing(8,280.7,1.3,.9,2.4);k.solid(square(4.9),280.7,284.2);slab(5.3,284.2,284.6)
    four(i=>{truss(P(i,-4.9,284.7,4.9),P(i,-1.2,284.7,.2),P(i,1,0,1),1.4,.2)
      // Four arches of lattice from the corners to the lantern.
      const q=(f,r)=>{const e=(1.4+cos(f)*(3.6+r)),y=286.3+sin(f)*(5.4+r);return P(i,e,y,e)},N=P(i,-1,0,1);for(let j=0;j<8;j++){const [a,b]=[j*PI/16,(j+1)*PI/16];for(const r of [-.35,.35])bar(q(a,r),q(b,r),N,.18);strip(q(a,j%2?-.35:.35),q(b,j%2?.35:-.35),N,.1)}truss(P(i,4.9,284.5,4.9),P(i,4.9,286.6,4.9),N,.7,.18)})
    slab(2.1,291.5,292.1);k.solid(square(1.9,.6),292.1,293.6);railing(2.3,293.6,.9,.8);k.cone(0,0,1.35,1.3,293.6,294.4,16);k.using({ink:'#6a7a80',kind:GLASS},()=>k.cone(0,0,1.2,1.2,294.4,296.6,16));k.cone(0,0,1.55,.85,296.6,298.4,16);k.cone(0,0,.85,.8,298.4,299.8,12);k.cone(0,0,.88,.88,299.8,300,12);k.cone(0,0,.09,.05,300,312.3,6);void ink
  }
  const flag=()=>['#30406c','#e6e1d6','#a63a35'].forEach((ink,j)=>k.using({ink,kind:CLOTH,loose:true},()=>{for(let e=0;e<2;e++){const q=(s,y)=>{const u=.1+(j+s)*1.5;return P(3,u,y-.02*u*u,sin(u*1.4)*.3)},[a,b]=[e/2,(e+1)/2],v=[q(a,308.9),q(b,308.9),q(b,312),q(a,312)];k.quad(...v);k.quad(...v.reverse())}}))
  const second=(r,span,ink,dark)=>{k.using({ink:dark,kind:IRON,span},()=>{slab(r-.8,112.2,114.7,15.4,{out:-1.1});slab(r,114.7,115.7,0,{top:['#8d867b',PAVING]})});if(!light)steel(ink,span,()=>brackets(17.2,r-.1,112.2,114.8,10))}
  /** Pedestals of masonry under the sixteen posts, and what runs inside the piers. */
  const feet=()=>{
    four(i=>{for(const [u,d] of [[58.2,58.2],[43.2,43.2],[43.2,58.2],[-43.2,58.2]]){
      const e=.5,[x,z]=[0,2].map(j=>P(i,u-Math.sign(u)*e,0,d-e)[j]);k.using({ink:'#c5b89c',kind:PLASTER},()=>{k.solid(rect(frame(x,z,134.47),6.4,6.4),-1.6,.5);k.solid(rect(frame(x,z,134.47),3.4,3.4),.5,2.6,{out:1.3})});k.using({ink:'#7c746a',kind:IRON},()=>k.solid(rect(frame(x,z,134.47),1.9,1.9),2.6,3.3,{out:.3}))}
      const m=put(AXES,...[[50.7,-50.7],[50.7,50.7],[-50.7,50.7],[-50.7,-50.7]][i]);k.using({ink:'#bdb197',kind:PLASTER},()=>{const f=frame(...m,134.47);k.solid(rect(f,23,23),-1.4,1.3,{holes:[rect(f,21.6,21.6)]})})})
  }
  const lifts=(ink,car,busy)=>four(i=>{
    // Rails of the lifts, slanting with the pier; stairs in the piers without a lift.
    const c=y=>(edge(y)+INNER(y))/2,q=(y,o)=>P(i,c(y)+o,y,c(y)+o*0),N=P(i,1,0,1),ys=[1,25,50.3,57.6,68.9,80,91,101.7,114.5]
    both(s=>{for(let j=1;j<ys.length;j++)bar(q(ys[j-1],s*1.6),q(ys[j],s*1.6),N,.4,.6)})
    if(busy.includes(i)){const y=[24,71,13,46][i],[x,,z]=q(y,0);k.using({ink:car,kind:PLAIN},()=>k.solid(rect(frame(x,z,134.47),4.2,4.2),y,y+4.6));k.using({ink:'#3e4850',kind:GLASS},()=>{for(const h of [.9,3])k.solid(rect(frame(x,z,134.47),4.26,4.26),y+h,y+h+1.1)})}
    else{const flight=(y0,y1,n)=>{for(let j=0;j<n;j++){const [a,b]=[mix(y0,y1,j/n),mix(y0,y1,(j+1)/n)],s=j%2?1:-1,m=c((a+b)/2);bar(P(i,m-s*3.2-2,a,m+2.6),P(i,m+s*3.2-2,b,m+2.6),[0,1,0],1.3,.18);k.using({ink},()=>{for(const o of [2,3.2])bar(P(i,m-s*3.2-2,a+1.1,m+o),P(i,m+s*3.2-2,b+1.1,m+o),[0,1,0],.06)})}};flight(1,57,18);flight(58,115,20)}
  })

  const RED='#7d4530',RED2='#5f3526',NOW='#8a6b48',NOW2='#6b5238',PAST='1000,1936',TODAY=[1937,1e4],OLD=PAST.split(',').map(Number)
  const named=(name,text,draw)=>k.using({item:{name,text}},draw)
  feet()
  for(const [ink,dark,all,done] of [[RED,RED2,OLD,[1889,1936]],[NOW,NOW2,TODAY,TODAY]]){
    named(['Piers and arches','Pfeiler und Bögen'],['The four piers stand at the four points of the compass. Each is 15 metres wide and leans inwards. The arches between them have a diameter of 74 metres and carry nothing; Eiffel called their role purely decorative.','Die vier Pfeiler stehen in den vier Himmelsrichtungen. Jeder ist 15 Meter breit und neigt sich nach innen. Die Bögen dazwischen haben 74 Meter Durchmesser und tragen nichts; Eiffel nannte ihre Rolle rein dekorativ.'],()=>steel(ink,all,piers))
    named(['First platform','Erste Plattform'],['57.63 metres above the ground. Below the edge stand the names of 72 French scholars and engineers, 18 on each side.','57,63 Meter über dem Boden. Unter dem Rand stehen die Namen von 72 französischen Gelehrten und Ingenieuren, 18 auf jeder Seite.'],()=>k.using({span:all},()=>firstFloor(ink,dark)))
    named(['Second platform','Zweite Plattform'],['115.73 metres above the ground.','115,73 Meter über dem Boden.'],()=>{steel(ink,all,legs);if(all===TODAY)second(21,TODAY,ink,dark)})
    named(['Upper tower','Oberer Turm'],['Above the second platform the four piers grow together. At the top the tower is only ten metres wide.','Über der zweiten Plattform wachsen die vier Pfeiler zusammen. Oben ist der Turm nur noch zehn Meter breit.'],()=>steel(ink,done,spire))
    steel(dark,done,()=>slab(edge(195)-.2,195,195.5,0))
    if(!light)steel(dark,done,()=>lifts(ink,all===TODAY?'#c9a23e':'#8d3b30',all===TODAY?[0,2,3]:[0,1,2,3]))
  }
  named(['Second platform','Zweite Plattform'],['115.73 metres above the ground. For the exhibition of 1900 it was made two metres wider on every side.','115,73 Meter über dem Boden. Für die Ausstellung von 1900 wurde sie auf jeder Seite zwei Meter breiter.'],()=>{second(18.8,[1000,1899],RED,RED2);second(20.8,[1900,1936],RED,RED2);steel(RED,[1889,1899],()=>railing(18.7,115.7,1.2,.9));steel(RED,[1900,1936],()=>railing(20.7,115.7,1.2,.9))})
  k.using({span:[1889,1936]},()=>{
    named(['Gallery','Galerie'],['In 1889 a covered walk with round arches ran around the first platform. Behind it stood four restaurants of wood, each in a style of its own.','1889 lief ein überdachter Gang mit Rundbögen um die erste Plattform. Dahinter standen vier Restaurants aus Holz, jedes in einem eigenen Stil.'],()=>{steel(RED,[1889,1936],()=>{gallery();railing(35.5,57.6,1.15,1)});restaurants()})
    named(['Lantern and flag','Laterne und Flagge'],['On 31 March 1889 Eiffel raised the flag, 312 metres above the ground. The lantern beneath it shone in blue, white and red. Above the visitors’ deck he kept rooms of his own.','Am 31. März 1889 hisste Eiffel die Flagge, 312 Meter über dem Boden. Die Laterne darunter leuchtete blau, weiß und rot. Über dem Stockwerk für die Besucher behielt er eigene Räume.'],()=>{steel(RED,[1889,1936],()=>crown(RED));flag()})
  })
  named(['Top','Spitze'],['Aerials for radio and television have made the tower higher, last in March 2022. It has measured 330 metres since then.','Antennen für Radio und Fernsehen haben den Turm erhöht, zuletzt im März 2022. Seitdem misst er 330 Meter.'],()=>k.using({span:TODAY},()=>today(NOW)))
  if(!light)k.using({ink:'#6f5a42',kind:PLAIN,loose:true,span:[1888,1888]},()=>four(i=>{
    // Cranes that climbed inside the piers.
    const y=115.7,c=(edge(y)+INNER(y))/2,p=(u,h,d)=>P(i,u,h,d);bar(p(c,y,c),p(c,y+9,c),P(i,0,0,1),.8);bar(p(c,y+5,c),p(c+5,y+13,c+6),P(i,0,0,1),.5);bar(p(c,y+9,c),p(c+5,y+13,c+6),P(i,0,0,1),.12);bar(p(c+5,y+13,c+6),p(c+5,y+3,c+6),P(i,0,0,1),.08)}))
}

// The measured houses leave the ground under the tower free (local east and south).
const BARE=[[[0,-93],[93,0],[0,93],[-93,0]]]
const more=(k,ground)=>{
  const {person}=props(k,ground);tower(k)
  for(let i=0;i<90;i++){const a=(k.roll()-.5)*170,b=(k.roll()-.5)*66;person(...put(AXES,a,b))}
}
const L=(a,b,y)=>{const [x,z]=put(AXES,a,b);return [round(x*10)/10,y,round(z*10)/10]}
const ring=list=>list.map(q=>put(AXES,...q))
export const castle=surveyed({
  id:'eiffeltower',name:['Eiffel Tower','Eiffelturm'],place:['Paris, France','Paris, Frankreich'],spot:[2.2945,48.85826],zero:33.5,survey:250,office:'fr',reach:260,woods:[0,0],fade:[250,430],usual:2026,more,
  clear:(x,z)=>{const a=x*AXES.ux+z*AXES.uz,b=-x*AXES.uz+z*AXES.ux;return abs(a)<67&&abs(b)<67},
  level:[[ring([[-64,-64],[64,-64],[64,64],[-64,64]]),0]],
  look:{loose:true,wall:['#ddd3c0',PLASTER],without:BARE[0],windows:{wide:1.6,high:2.1,every:6,story:3.6}},
  home:[[0,150,0],160,8,640],cover:[[0,140,0],152,3,560],mini:{view:[[0,150,0],160,14,620],foot:0},
  stages:[
    [1888,['Building, 1888','Bau, 1888'],['The tower in the summer of 1888. The second platform is just being finished. Cranes climb inside the piers and lift the parts, which come ready drilled from the works in Levallois-Perret.','Der Turm im Sommer 1888. Die zweite Plattform wird gerade fertig. Kräne klettern in den Pfeilern mit und heben die Teile, die fertig gebohrt aus dem Werk in Levallois-Perret kommen.']],
    [1889,['World’s fair, 1889','Weltausstellung, 1889'],['The tower as the entrance to the world’s fair: reddish brown, 312 metres high with its flag, with round arches along the first platform and four restaurants. It stayed much like this until 1937.','Der Turm als Eingang der Weltausstellung: rotbraun, mit Flagge 312 Meter hoch, mit Rundbögen an der ersten Plattform und vier Restaurants. So blieb er im Wesentlichen bis 1937.']],
    [2026,['Today','Heute'],['The arches and ornaments of the first platform are gone, the colour is yellow-brown again. Aerials have brought the height to 330 metres.','Die Rundbögen und Verzierungen der ersten Plattform sind verschwunden, die Farbe ist wieder gelbbraun. Antennen haben die Höhe auf 330 Meter gebracht.']]],
  sights:[
    [['From the Champ de Mars','Vom Marsfeld'],[0,120,0],134.5,2,430],
    [['Great arch','Großer Bogen'],[0,34,0],134.5,2,150],
    [['The 72 names','Die 72 Namen'],L(35,0,53),140,3,42,1889],
    [['Gallery of 1889','Galerie von 1889'],[0,60,0],150,12,105,1889],
    [['First platform today','Erste Plattform heute'],[0,60,0],170,20,125,2026],
    [['Foot of a pier','Fuß eines Pfeilers'],[0,8,72],180,10,55],
    [['Second platform','Zweite Plattform'],[0,115,0],155,10,95],
    [['Top of 1889','Spitze von 1889'],[0,286,0],150,3,62,1889],
    [['Top today','Spitze heute'],[0,296,0],150,3,90,2026],
    [['Building site','Baustelle'],[0,60,0],160,6,330,1888],
    [['In the evening','Am Abend'],[0,130,0],150,2,470,2026,[292,3]],
    [['From above','Von oben'],[0,60,0],150,48,470]],
  story:[
    ['For the world’s fair of 1889 Paris wanted a tower 300 metres high. Maurice Koechlin and Émile Nouguier, engineers in Gustave Eiffel’s firm, had drawn one, and the architect Stephen Sauvestre gave it its arches. Digging began at the end of January 1887.','Für die Weltausstellung von 1889 wünschte sich Paris einen 300 Meter hohen Turm. Maurice Koechlin und Émile Nouguier, Ingenieure in Gustave Eiffels Firma, hatten einen gezeichnet, und der Architekt Stephen Sauvestre gab ihm seine Bögen. Ende Januar 1887 begannen die Erdarbeiten.'],
    ['18,038 parts of wrought iron are held together by two and a half million rivets. The iron weighs 7,300 tonnes. After two years, two months and five days the tower was ready: on 31 March 1889 Eiffel climbed it and raised the flag. In the year of the fair almost two million people came.','18.038 Teile aus Schmiedeeisen werden von zweieinhalb Millionen Nieten zusammengehalten. Das Eisen wiegt 7.300 Tonnen. Nach zwei Jahren, zwei Monaten und fünf Tagen war der Turm fertig: Am 31. März 1889 stieg Eiffel hinauf und hisste die Flagge. Im Jahr der Ausstellung kamen fast zwei Millionen Menschen.'],
    ['The tower was to stand for only twenty years. Eiffel opened it to science, and from 1904 the army tested radio there. That made it too useful to pull down. In 1937 the ornaments of the first platform were taken off to make it look modern.','Der Turm sollte nur zwanzig Jahre stehen. Eiffel öffnete ihn der Wissenschaft, und ab 1904 erprobte das Militär dort den Funk. Damit war er zu nützlich, um ihn abzureißen. 1937 nahm man den Schmuck der ersten Plattform ab, damit er modern aussah.'],
    ['Its colour has changed often: Venetian red in the workshop, reddish brown in 1889, yellow in 1899, from 1907 yellow-brown, from 1968 a brown of its own. In the latest repainting the yellow-brown came back. Since 15 March 2022 the tower has measured 330 metres.','Seine Farbe hat oft gewechselt: Venezianischrot in der Werkstatt, Rotbraun 1889, Gelb 1899, ab 1907 Gelbbraun, ab 1968 ein eigenes Braun. Mit dem jüngsten Anstrich kam das Gelbbraun zurück. Seit dem 15. März 2022 misst der Turm 330 Meter.']],
  about:['Place, turn and outline follow the laser survey of the French mapping agency, checked with the figures and the drawing in Eiffel’s own book of 1900. The levels of the lattice, the arches, the gallery and the top of 1889 were read from photographs of 1889 and the 1890s. The lattice keeps its pattern, but each beam is simpler than in reality. The restaurants of 1889, the lifts, the pavilions on the first platform and the aerials are simplified. Trees and houses around are those of today in all years; the buildings of the world’s fair are not shown.','Lage, Drehung und Umriss folgen der Laservermessung des französischen Kartendienstes, geprüft an den Zahlen und der Zeichnung in Eiffels eigenem Buch von 1900. Die Höhen des Gitterwerks, die Bögen, die Galerie und die Spitze von 1889 wurden aus Fotografien von 1889 und den 1890er-Jahren abgelesen. Das Muster des Gitterwerks stimmt, die einzelnen Träger sind aber einfacher als in Wirklichkeit. Die Restaurants von 1889, die Aufzüge, die Pavillons der ersten Plattform und die Antennen sind vereinfacht. Bäume und Häuser ringsum sind in allen Jahren die von heute; die Bauten der Weltausstellung fehlen.'],
  sources:[['Gustave Eiffel: La Tour Eiffel en 1900','https://archive.org/details/latoureiffelen1900eiff'],['Eiffel Tower: height','https://www.toureiffel.paris/en/news/history-and-culture/300-330-meters-story-towers-height'],['Eiffel Tower: painting','https://www.toureiffel.paris/en/the-monument/painting-eiffel-tower'],['Eiffel Tower: world’s fair','https://www.toureiffel.paris/en/the-monument/universal-exhibition'],['Eiffel Tower: construction','https://www.toureiffel.paris/en/news/130-years/construction-eiffel-tower-exemplary-project'],['Library of Congress: photochrom of the 1890s','https://www.loc.gov/item/2001698582/'],['University of St Andrews: the 72 names','https://mathshistory.st-andrews.ac.uk/Honours/Eiffel_m/'],['nonsite.org: The Ornamented Eiffel Tower','https://nonsite.org/the-ornamented-eiffel-tower/']]
})
