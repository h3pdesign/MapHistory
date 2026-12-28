import {ASHLAR,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,TILES,arc} from './kit.js'
import {axes} from './axes.js'
import {F,carpenter,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {gardens} from './herrenhausenGarden.js'

// Herrenhausen with the Great Garden, the Berggarten and the Georgengarten. Its land, hedges, box and trees lie in public/castles/herrenhausen.region.dem,
// see region.js. Buildings by hand: outlines, eaves and ridges after the official models of Lower Saxony, fronts after photographs.
// The garden has axes of its own from the middle of the palace: u to the right as seen from the garden, v towards the garden. Heights are metres over 50.
const G=axes(-26.4,-27,11.96),{L,W,at,box}=G
const CREAM='#ece7d8',PALE='#f3efe4',PLINTH='#cdc6b4',DARK='#54494a',YELLOW='#e9c56a',STONE='#c2ad86',SLATE='#4d565e',RED='#95604c',GREEN='#2f5148',WHITE='#efece4'

function build(k,ground){
  const m=carpenter(k,{stone:STONE,trim:PALE,roof:RED}),{loose,block,arch,figure,vase,balustrade}=m
  const {u,item,wall,roof,some,band,gothic}=scrollwork(k,m,ground,{wall:CREAM,trim:PALE,tile:RED,slate:DARK,pale:[PALE,STONE]})
  const both=draw=>{draw(1);draw(-1)},ring=(list,y0,y1,ink,kind=PLASTER,o)=>u({ink,kind,...o},()=>k.solid(list,y0,y1))
  const cornice=(f,y,ink=PALE,{a=0,b=f.long,out=.5}={})=>loose(ink,PLAIN,()=>{block(f,a-.06,b+.06,y-.95,y-.75,.1);block(f,a-.1,b+.1,y-.42,y-.2,out*.55);block(f,a-out*.8,b+out*.8,y-.2,y,out)})
  /** Joints of the plaster, left out where an opening lies [middle, foot, width, height]. */
  const joints=(f,y0,y1,holes,ink,step=.46)=>loose(ink,PLAIN,()=>{for(let y=y0;y<y1;y+=step){let a=.02;for(const [c,b,w,h] of [...holes].filter(o=>y>o[1]-.25&&y<o[1]+o[3]+.25).sort((p,q)=>p[0]-q[0])){if(c-w/2-.18>a+.1)block(f,a,c-w/2-.18,y,y+.035,.012);a=c+w/2+.18}if(f.long>a+.1)block(f,a,f.long-.02,y,y+.035,.012)}})
  const hood=(f,c,y,w,peak=false,ink=PALE)=>loose(ink,PLAIN,()=>{block(f,c-w/2,c+w/2,y,y+.17,.26);block(f,c-w/2+.1,c+w/2-.1,y-.14,y,.12);if(peak)for(const s of [-1,1])k.beam(spot(f,c+s*w/2,.14,y+.2),spot(f,c,.14,y+.62),.28,.13)})
  const people=(u_,v,y,h,o={})=>{const [x,z]=L(u_,v);figure(x,y,z,h,{ink:WHITE,...o})}

  // ---------------------------------------------------------------- Palace
  const M=.3,Y=1.8,E=13.4,bay=i=>6.65+2.93*i,sash={bars:[2,3],ink:PALE}
  function palace(){
    const A=-31.6,B=32.2,N=W('n',A,B,-8.6),S=W('s',A,B,7.5),of=(f,list)=>list.map(q=>f.of(M+q)),nine=Array.from({length:9},(_,i)=>bay(i)).flatMap(q=>[q,-q]),mid=[-2.9,0,2.9]
    const fronts=(f,low,high)=>{wall(f,E,[...some(f,low.map(c=>[c,3.62,1.08,2]),sash),...some(f,high.map(c=>[c,7.7,1.08,2.2]),sash)]);const holes=[...low.map(c=>[c,3.62,1.08,2]),...high.map(c=>[c,7.7,1.08,2.2])];joints(f,3.3,11.4,holes,'#dcd6c5');loose(PLINTH,PLAIN,()=>block(f,-.05,f.long+.05,1.2,3.05,.09));band(f,7.05,PALE,.2,.12);cornice(f,E);band(f,12.05,PALE,.12,.09)
      for(const c of high)hood(f,c,10.25,1.75)
      // Teeth below the cornice.
      loose(PALE,PLAIN,()=>{for(let i=0;i<f.long/.42;i++)block(f,i*.42+.08,i*.42+.28,12.72,12.92,.2)})}
    fronts(N,of(N,[...nine,-2.9,2.9]),of(N,[...nine,...mid]));fronts(S,of(S,[...nine].filter(q=>Math.abs(q)>12&&Math.abs(q)<24)),of(S,[...nine.filter(q=>Math.abs(q)<28),...mid]))
    // Glazed doors beside the wings.
    for(const q of [-24.23,24.23])loose(WHITE,PLAIN,()=>{const c=S.of(M+q);block(S,c-.75,c+.75,2.1,5.6,.05);u({ink:'#3c454c',kind:GLASS},()=>{for(const s of [-.36,.36])for(const y of [2.4,3.4,4.4])block(S,c+s-.28,c+s+.28,y,y+.86,.07)})})
    for(const [d,c,a,b] of [['w',A,-8.6,7.5],['e',B,-8.6,7.5]]){const f=W(d,a,b,c);wall(f,E,some(f,[3,8,13].map(q=>[q,7.7,1.08,2.2]),sash));cornice(f,E);band(f,7.05,PALE,.2,.12)}
    // The low gable of three bays on both fronts, on the court side with an attic and four figures.
    for(const f of [N,S]){
      const c=f.of(M),g=f.part(c-4.85,c+4.85,.28),t=f===N?15.1:15.3,court=f===N
      u({ink:CREAM,kind:PLASTER},()=>{k.polygon([spot(g,0,0,E-.02),spot(g,9.7,0,E-.02),spot(g,4.85,0,t)]);for(const q of [0,9.7])block(g,Math.min(q,Math.abs(q-.02)),Math.min(9.7,q+.02),7.3,E,.01,-.3)})
      loose(PALE,PLAIN,()=>{block(g,0,.55,7.3,E-1,.06,-.3);block(g,9.15,9.7,7.3,E-1,.06,-.3);for(const s of [-1,1])k.beam(spot(g,4.85+s*5.3,.2,E+.12),spot(g,4.85,.2,t+.22),.75,.26);block(g,-.35,10.05,E-.2,E,.5);for(let i=0;i<18;i++)k.beam(spot(g,.55+i*.5,.08,11.72+(i%2?.12:0)),spot(g,.85+i*.5,.08,11.84-(i%2?.12:0)),.12,.09)})
      hood(f,c,10.25,1.75,true)
      if(court){
        u({ink:CREAM,kind:PLASTER},()=>k.solid(box(M-4.85,M+4.85,-8.75,-7.7),E-.1,16.1));loose(PALE,PLAIN,()=>k.solid(box(M-5,M+5,-8.9,-7.55),16.1,16.3));for(const q of [-4.5,-1.5,1.5,4.5])people(M+q,-8.2,16.3,1.75,{turn:348,arm:q>0,n:8})
        // Relief of two supporters in the gable.
        for(const s of [-1,1])loose(PALE,PLAIN,()=>k.beam(spot(g,4.85+s*.5,.06,14.3),spot(g,4.85+s*1.9,.06,13.8),.3,.12))
      }else{roof([[spot(g,-.4,.3,E),spot(g,4.85,.3,t+.1),spot(g,4.85,-6,t+.1),spot(g,-.4,-1.8,E)],[spot(g,10.1,.3,E),spot(g,4.85,.3,t+.1),spot(g,4.85,-6,t+.1),spot(g,10.1,-1.8,E)]],DARK);loose(PALE,PLAIN,()=>{k.cone(...at(M,7.95,0).filter((_,i)=>i!==1),.05,.05,14.2,14.3,6);for(const s of [-1,1]){k.beam(spot(g,4.85+s*.25,.07,13.9),spot(g,4.85+s*1.2,.07,14.25),.3,.12);k.beam(spot(g,4.85+s*1.2,.07,14.25),spot(g,4.85+s*2.3,.07,13.75),.24,.12)}block(g,4.5,5.2,13.65,14.55,.13)})}
    }
    // Hipped roof behind the gutter, six broad chimneys.
    ring(box(A+.3,B-.3,-8.2,7.1),E-.2,E-.12,'#8f9290');const e=E-.1,a=[at(-29.2,-7,e),at(29.8,-7,e),at(29.8,5.7,e),at(-29.2,5.7,e)],r=[at(-25.6,-.7,17.3),at(25.8,-.7,17.3)];roof([[a[1],a[0],r[0],r[1]],[a[3],a[2],r[1],r[0]],[a[2],a[1],r[1]],[a[0],a[3],r[0]]],DARK)
    for(const q of [-24.4,-17.5,-8.6,9,17.4,24.4]){u({ink:CREAM,kind:PLASTER,loose:'roof'},()=>k.solid(box(q-.75,q+.75,-1.4,.1),16,17.95));loose(PALE,PLAIN,()=>k.solid(box(q-.95,q+.95,-1.6,.3),17.95,18.1))}
    // Porch of the court with its balcony.
    const p=box(M-5.1,M+5.1,-12.1,-8.6);loose(PALE,PLAIN,()=>{k.solid(box(M-5.2,M+5.2,-12.4,-8.6),1.2,2.05);k.solid(p,6.1,6.75);k.solid(box(M-5.35,M+5.35,-12.35,-8.6),6.75,6.95);for(const q of [-4.75,-1.75,1.75,4.75])for(const v of [-11.7]){const [x,z]=L(M+q,v);k.column(x,z,.3,2.05,6.1,{n:12})}});
    for(const [f,l] of [[W('n',M-5,M+5,-12.05),10],[W('w',-12.05,-8.6,M-5),3.4],[W('e',-12.05,-8.6,M+5),3.4]])balustrade(f,0,l,6.95,{h:.85,every:l>5?3.3:3.4,step:.3,ink:PALE})
    loose('#4b3a2c',PLAIN,()=>block(N,N.of(M)-1.1,N.of(M)+1.1,2.05,5.6,.05))
    stairs();wings();yard()
  }
  /** Balcony and curved double stairs on the garden side. */
  function stairs(){
    const S=W('s',M-4.9,M+4.9,10.1),c=4.9,top=5.75;wall(S,top,[[S.at(c),2,'rect',2.7,3.3,.9,'wall'],...[-3.1,3.1].map(q=>[S.at(c+q),2.3,'round',1.15,2.9,.45,'wall'])],{ink:PALE})
    loose(WHITE,PLAIN,()=>block(S,c-.7,c+.7,2,4.7,-.75,-.88));u({ink:'#3c454c',kind:GLASS},()=>{for(const s of [-.33,.33])for(const y of [2.7,3.35,4])block(S,c+s-.26,c+s+.26,y,y+.55,-.7,-.8)})
    loose(PALE,PLAIN,()=>{for(const q of [-1.75,1.75,-4.55,4.55]){block(S,c+q-.28,c+q+.28,1.8,5.2,.1);block(S,c+q-.36,c+q+.36,5.05,5.25,.16)}k.solid(box(M-5.1,M+5.1,7.5,10.45),top,top+.25);for(let i=0;i<22;i++)block(S,.15+i*.44,.35+i*.44,5.55,top,.24)})
    for(const d of ['w','e']){const f=W(d,7.5,10.1,d==='w'?M-4.9:M+4.9);wall(f,top,[],{ink:PALE})}balustrade(W('s',M-4.7,M+4.7,10.25),0,9.4,top+.25,{h:.85,every:2.4,step:.27,ink:PALE})
    both(s=>{
      const n=20,P=(i,r)=>{const t=(-62+158*i/n)/57.2958;return L(M+s*(4.1+Math.cos(t)*r),11.2+Math.sin(t)*r)},h=i=>6-(6-Y)*i/n
      for(let i=0;i<n;i++){const q=[P(i,2.1),P(i,4.4),P(i+1,4.4),P(i+1,2.1)];u({ink:'#d9d3c3',kind:PLASTER},()=>k.solid(q,1.2,h(i+1)+.05))
        // Closed wall outside with its handrail and balusters.
        for(const r of [2.1,4.4]){const a=P(i,r),b=P(i+1,r);loose(PALE,PLAIN,()=>{k.beam([a[0],h(i)+.12,a[1]],[b[0],h(i+1)+.12,b[1]],.3,.2);k.beam([a[0],h(i)+.95,a[1]],[b[0],h(i+1)+.95,b[1]],.3,.15);for(let j=0;j<(r>3?2:1);j++){const t=(j+.5)/(r>3?2:1),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=h(i)+(h(i+1)-h(i))*t;k.cone(x,z,.09,.06,y+.2,y+.9,6,{under:false,over:false})}})}}
      for(const [i,r] of [[0,4.4],[0,2.1],[10,4.4],[20,4.4],[20,2.1]]){const [x,z]=P(i,r);loose(PALE,PLAIN,()=>{k.solid(arc(x,z,.3,0,360,8),1.2,h(i)+1.15);k.solid(arc(x,z,.4,0,360,8),h(i)+1.15,h(i)+1.28)})}
    })
  }
  /** Two low wings under terraces; their first third carries an upper floor. */
  function wings(){
    both(s=>{
      const [i0,o0,i1,o1]=s>0?[25.6,34.4,28.7,37.9]:[-26,-34.7,-29.2,-38.2],p=(q,v)=>L(q,v),T=6.3
      const inn=s>0?F(p(i0,7.5),p(i1,60.6)):F(p(i1,60.8),p(i0,7.5)),out=s>0?F(p(o1,60.4),p(o0,7.5)):F(p(o0,7.5),p(o1,60.8)),end=s>0?F(p(i1,60.6),p(o1,60.4)):F(p(o1,60.8),p(i1,60.8)),n=17,us=f=>Array.from({length:n},(_,i)=>1.7+(f.long-3.4)*i/(n-1))
      for(const f of [inn,out]){const list=us(f);wall(f,T,some(f,list.map(c=>[c,3.3,1.05,2]),sash));joints(f,3,5.6,list.map(c=>[c,3.3,1.05,2]),'#dcd6c5');loose(PLINTH,PLAIN,()=>block(f,0,f.long,.6,2.5,.08));cornice(f,T,PALE,{out:.35});balustrade(f,.1,f.long-.1,T,{h:.85,every:4.4,step:.5,out:-.15,ink:PALE})}
      wall(end,T,some(end,[2.2,end.long-2.2].map(c=>[c,3.3,1.05,2]),sash));loose(PLINTH,PLAIN,()=>block(end,0,end.long,.6,2.5,.08));cornice(end,T,PALE,{out:.35});balustrade(end,.1,end.long-.1,T,{h:.85,every:3,step:.4,out:-.15,ink:PALE});loose('#53606a',GLASS,()=>block(end,end.long/2-1.3,end.long/2+1.3,1.7,4.9,.05))
      ring([p(i0,7.5),p(i1,60.6),p(o1,60.6),p(o0,7.5)],T-.3,T-.05,'#d5d2c8',PAVING);for(const v of [36,s>0?40:39])ring([p(s*(29.6+v*.02),32.5),p(s*(29.6+v*.02),v+4),p(s*(33+v*.02),v+4),p(s*(33+v*.02),32.5)],T,T+.35,'#b9bcbb')
      // Upper floor.
      const V=s>0?20.2:18.2,a=s*27.6,b=s*34.9,Q=W(s>0?'w':'e',7.5,V,a),O=W(s>0?'e':'w',7.5,V,b),K=W('s',Math.min(a,b),Math.max(a,b),V),c=[9.3,12.2,15.1,...s>0?[18]:[]]
      for(const f of [Q,O]){const list=c.map(f.of);wall(f,12.1,some(f,list.map(q=>[q,7.6,1.05,2.1]),sash),{y0:T-.1});cornice(f,12.1,PALE,{out:.4});joints(f,7.3,10.8,list.map(q=>[q,7.6,1.05,2.1]),'#dcd6c5');for(const q of list)hood(f,q,10.05,1.7)}
      wall(K,12.1,some(K,[2,5.3].map(q=>[q,7.6,1.05,2.1]),sash),{y0:T-.1});cornice(K,12.1,PALE,{out:.4});for(const q of [2,5.3])hood(K,q,10.05,1.7)
      const g=[at(a,6.5,12.1),at(b,6.5,12.1),at(b,V,12.1),at(a,V,12.1)],r=[at(s*31.2,6.5,12.9),at(s*31.2,V-3.4,12.9)];roof([[g[0],g[3],r[1],r[0]],[g[1],g[2],r[1],r[0]],[g[2],g[3],r[1]]],'#8b969c')
      // Low blocks beside the court of honour and between palace and wings.
      for(const [q0,q1,v0,v1] of [[31.9,40,-14.7,-7.4],[31.9,37.6,-7.4,7.6]]){const x=[s*q0,s*q1].sort((m_,n_)=>m_-n_);for(const [d,a_,b_,c_] of [['n',x[0],x[1],v0],['s',x[0],x[1],v1],[s>0?'e':'w',v0,v1,s*q1],[s>0?'w':'e',v0,v1,s*q0]]){const f=W(d,a_,b_,c_),list=f.long>7.8?[2,f.long/2,f.long-2]:[2.2,f.long-2.2];if(d==='s'&&v0<-10)continue;wall(f,T,some(f,list.map(q=>[q,3.5,1.05,2]),sash));cornice(f,T,PALE,{out:.35});balustrade(f,.1,f.long-.1,T,{h:.85,every:3.4,step:.42,out:-.15,ink:PALE})}ring(box(...x,v0+.1,v1-.1),T-.3,T-.05,'#d5d2c8',PAVING)}
    })
  }
  /** Court of honour with its curved wall, and the raised beds and light wells between the wings. */
  function yard(){
    const P=(a,r=37)=>L(Math.sin(a/57.2958)*r,-22-Math.cos(a/57.2958)*r),n=30
    for(let i=0;i<n;i++){const a=-88+176*i/n,b=-88+176*(i+1)/n;if(Math.abs((a+b)/2)<7)continue;u({ink:CREAM,kind:PLASTER},()=>k.solid([P(a,36.7),P(b,36.7),P(b,37.2),P(a,37.2)],1.4,6.3));loose(PALE,PLAIN,()=>{k.solid([P(a,36.55),P(b,36.55),P(b,37.35),P(a,37.35)],6.3,6.5);k.solid([P(a,36.6),P(b,36.6),P(b,37.3),P(a,37.3)],1.4,2.9)})
      if(i%3===0){loose('#4b6336',LEAVES,()=>k.cone(...L(Math.sin(a/57.2958)*35.2,-22-Math.cos(a/57.2958)*35.2),.75,.08,2.1,5.2,9))}}
    both(s=>{const [x,z]=P(s*6.6,36.95);loose(PALE,PLAIN,()=>{k.solid(arc(x,z,.85,57,417,4),1.4,6.9);k.solid(arc(x,z,1.05,57,417,4),6.9,7.2)});vase(x,7.2,z,1.3,{ink:PALE})})
    const f=W('n',-3.6,3.6,-58.9);loose('#3a4344',IRON,()=>{for(const y of [2.5,3.9])k.beam(spot(f,0,0,y),spot(f,f.long,0,y),.07,.07);for(let i=0;i<=28;i++)k.beam(spot(f,i*f.long/28,0,2.3),spot(f,i*f.long/28,0,4.3),.05,.05)})
    both(s=>{
      const bed=(list,o={})=>{const q=list.map(([a,b])=>L(s*a,b));ring(q,.8,2.15,'#c9c1ae',ASHLAR,o);u({ink:'#697f49',kind:EARTH,loose:true},()=>k.lid(list.map(([a,b])=>{const cx=15.2,cz=(list[0][1]+list.at(-1)[1])/2;return L(s*(cx+(a-cx)*.95),cz+(b-cz)*.965)}),2.2))}
      bed([[8.6,37.4],[22,37.4],[22,55.4],[8.6,55.4]]);bed([[8.6,21],[11.2,19.6],[13,17.4],[14.4,14],[14.4,31.8],[8.6,31.8]]);ring([[14.6,14],[21.8,14],[21.8,31.8],[14.6,31.8]].map(([a,b])=>L(s*a,b)),.8,2.05,'#c9c1ae',ASHLAR)
      // Light well of the halls below the court.
      u({ink:'#1f3a34',kind:GLASS,loose:true},()=>k.lid([[16.3,15.9],[20,15.9],[20,30.6],[16.3,30.6]].map(([a,b])=>L(s*a,b)),2.09));for(const [a,b,c] of [[15.9,30.9,16.1],[15.9,30.9,20.2]]){const g=W('e',a,b,s*c);loose('#a9c4be',GLASS,()=>block(g,0,g.long,2.05,2.95,.03,0));loose('#d5dad6',PLAIN,()=>block(g,0,g.long,2.95,3,.05,-.02))}
    })
  }

  // ---------------------------------------------------------------- Gallery
  function gallery(){
    const y=1.2,e=10.35,win={bars:[2,4],ink:STONE,frame:.24},right=Array.from({length:8},(_,i)=>3.4+3.37*i),I=143.3
    const plain=(f,list)=>{wall(f,e,[...some(f,list.map(c=>[c,2,1.35,2.95]),win),...some(f,list.map(c=>[c,5.95,1.35,2.15]),win)],{ink:YELLOW});loose(STONE,PLAIN,()=>block(f,-.04,f.long+.04,.4,1.95,.1));cornice(f,e,STONE,{out:.55});for(const c of list)hood(f,c,8.35,1.75,false,STONE)}
    const corners=f=>loose(STONE,PLAIN,()=>{for(const q of [0,f.long-.9])for(let j=0;j<16;j++)block(f,q-(j%2&&q?.25:0)-.02,q+.9+(j%2&&!q?.25:0)+.02,1.95+j*.46,2.37+j*.46,.09)})
    const parts=[['s',109.6,136.8,6.5],['s',149.8,177,6.5]];parts.forEach(([d,a,b,c],i)=>{const f=W(d,a,b,c);plain(f,right.map(q=>i?q:27.2-q))})
    for(const [a,b] of [[98.9,109.6],[177,187.8]]){const f=W('s',a,b,9.35);plain(f,[2.6,5.35,8.1]);corners(f);for(const [d,c] of [['w',a],['e',b]]){const o=(d==='w')===(a<100),g=W(d,o?-8:6.5,9.35,c);plain(g,o?[3,7,11,15]:[]);if(o)corners(g)}}
    const N=W('n',98.9,187.8,-8.05);plain(N,Array.from({length:26},(_,i)=>2.4+i*3.364))
    // Mansard roof of slate with dormers, a hipped roof over both ends.
    const steep=(f,a,b)=>roof([[spot(f,-a,.45,e),spot(f,f.long+b,.45,e),spot(f,f.long-Math.sign(b)*1.4,-1.5,13.1),spot(f,Math.sign(a)*1.4,-1.5,13.1)]],SLATE),ridge=16.55,A=98.9,B=187.8,mid=-.4
    roof([[at(110.05,6.95,e),at(176.55,6.95,e),at(178.5,5,13.1),at(108.1,5,13.1)]],SLATE);steep(N,.45,.45);for(const [d,c] of [['w',A],['e',B]])steep(W(d,-8.05,9.35,c),.45,.45);for(const [a,b] of [[A,109.6],[177,B]])steep(W('s',a,b,9.35),.45,.45)
    roof([[at(100.4,5,13.1),at(186.3,5,13.1),at(B-8,mid,ridge),at(A+8,mid,ridge)],[at(186.3,-6.5,13.1),at(100.4,-6.5,13.1),at(A+8,mid,ridge),at(B-8,mid,ridge)],[at(100.4,-6.5,13.1),at(100.4,7.85,13.1),at(A+5.35,1.4,ridge),at(A+8,mid,ridge)],[at(186.3,7.85,13.1),at(186.3,-6.5,13.1),at(B-8,mid,ridge),at(B-5.35,1.4,ridge)],
      [at(100.4,7.85,13.1),at(108.1,7.85,13.1),at(A+5.35,1.4,ridge)],[at(108.1,7.85,13.1),at(108.1,5,13.1),at(A+8,mid,ridge),at(A+5.35,1.4,ridge)],[at(178.5,7.85,13.1),at(186.3,7.85,13.1),at(B-5.35,1.4,ridge)],[at(178.5,5,13.1),at(178.5,7.85,13.1),at(B-5.35,1.4,ridge),at(B-8,mid,ridge)]],SLATE)
    for(const [a,b] of [[108.1,110.05],[178.5,176.55]])roof([[at(a,7.85,13.1),at(b,9.8,e),at(b,6.95,e),at(a,5,13.1)]],SLATE)
    const dormer=(f,c)=>{const g=f.part(0,f.long,-.55);loose('#6d7479',PLAIN,()=>{block(g,c-.72,c+.72,11,12.55,.35,-1.2);k.beam(spot(g,c-.95,.5,12.6),spot(g,c,.5,13.05),.12,.16);k.beam(spot(g,c+.95,.5,12.6),spot(g,c,.5,13.05),.12,.16);block(g,c-.85,c+.85,12.55,12.7,.45,-1.4);block(g,c-.4,c+.4,12.7,12.92,.4,-1.4)});loose('#333c44',GLASS,()=>block(g,c-.42,c+.42,11.2,12.35,.37,.3));loose(WHITE,PLAIN,()=>{block(g,c-.03,c+.03,11.2,12.35,.39,.3);block(g,c-.42,c+.42,11.75,11.8,.39,.3)})}
    for(const q of [111.4,114.6,121.1,124.5,131.4,134.9,151.7,155.1,161.8,165.3,171.8,175.2])dormer(W('s',99,188,6.5),q-99);for(const q of [104.2,182.4])dormer(W('s',99,188,9.35),q-99);for(let i=0;i<9;i++)dormer(N,5+i*9.8)
    for(let i=0;i<10;i++){const q=103.2+i*8.9;u({ink:'#b7a27c',kind:PLASTER,loose:'roof'},()=>k.solid(box(q-.4,q+.4,mid-.45,mid+.45),16,18));loose('#7d766a',PLAIN,()=>k.solid(box(q-.55,q+.55,mid-.6,mid+.6),17.85,18.05))}
    // The middle: a portal of double columns, an attic with a triple window, putti on the gables.
    const f=W('s',I-6.5,I+6.5,7.1),c=6.5,up=13.1;wall(f,up,[...some(f,[c-4.35,c+4.35].flatMap(q=>[[q,2,1.4,2.95],[q,5.95,1.4,2.15],[q,10.95,1.45,1.35]]),win),...some(f,[c-1.45,c+1.45].map(q=>[q,10.95,1.05,1.35]),{...win,bars:[2,2]}),...gothic(f,c,10.95,1.15,2.1,{kind:'round',ink:STONE}),[f.at(c),1.5,'rect',2.6,4.5,.35,'pane']],{ink:YELLOW});corners(f)
    for(const [d,q] of [['w',I-6.5],['e',I+6.5]])wall(W(d,3,7.1,q),up,[],{ink:YELLOW});loose(STONE,PLAIN,()=>{block(f,0,f.long,.4,1.95,.12);block(f,-.4,f.long+.4,9.95,e,.5);block(f,-.3,f.long+.3,9.6,9.8,.2);block(f,0,f.long,10.35,10.8,.12);block(f,-.3,c-1.1,12.8,up+.05,.4);block(f,c+1.1,f.long+.3,12.8,up+.05,.4);arch(f,c,12.4,12.45,.85,.6,.4,12);for(const q of [.1,c-2.4,c+1.95,f.long-.55])block(f,q,q+.45,10.8,12.8,.16)
      // Portal.
      block(f,c-2.75,c+2.75,6.55,7.15,.85);block(f,c-2.95,c+2.95,7.15,7.4,1.05);for(const s of [-1,1]){k.beam(spot(f,c+s*3,.6,7.5),spot(f,c,.6,9.05),.9,.3);for(const [q,o] of [[1.75,.35],[2.4,.6]]){const [x,z]=f.at(c+s*q,o);k.column(x,z,.24,2,6.55,{n:10});block(f,c+s*q-.38,c+s*q+.38,1.2,2,o+.35)}}});u({ink:'#d8c8a4',kind:PLASTER,loose:true},()=>k.polygon([spot(f,c-2.8,.45,7.4),spot(f,c+2.8,.45,7.4),spot(f,c,.45,8.9)]))
    loose('#4a2a20',PLAIN,()=>{for(const q of [-1.28,-.05,1.18])block(f,c+q,c+q+.1,1.5,6,-.2,-.36);for(const h of [1.5,3.1,4.6])block(f,c-1.28,c+1.28,h,h+.12,-.2,-.36)})
    for(const [q,h,o,t] of [[-1.7,8.35,.6,0],[1.7,8.35,.6,1],[0,9.2,.6,1],[-4.6,up,.1,0],[-2.4,up,.1,1],[-.75,13.75,.1,0],[.75,13.75,.1,1],[2.4,up,.1,0],[4.6,up,.1,1],[-6.3,up,.1,1],[6.3,up,.1,0]]){const [x,z]=f.at(c+q,o);figure(x,h,z,1.35,{ink:WHITE,turn:f.turn+90+(t?35:-35),arm:!!t,n:7})}
    const w=5.2;roof([[at(I-w-1.6,7.5,up+.05),at(I+w+1.6,7.5,up+.05),at(I+w,mid,15.2),at(I-w,mid,15.2)]],SLATE)
  }

  // ---------------------------------------------------------------- Orangery
  function orangery(){
    const tall=(f,us)=>{loose(GREEN,PLAIN,()=>{for(const c of us){for(const t of [-.5,0,.5])block(f,c+t-.035,c+t+.035,3.25,7.7,-.2,-.3);for(let j=1;j<6;j++)block(f,c-.95,c+.95,3.1+j*.72,3.16+j*.72,-.2,-.3)}});loose(WHITE,PLAIN,()=>{for(const c of us)block(f,c-1.2,c+1.2,2.95,3.15,.14)});return us.flatMap(c=>gothic(f,c,3.15,1.9,4.9,{kind:'round',ink:WHITE,rim:.28}))}
    const line=(f,us,e=10,ops=[])=>{wall(f,e,[...tall(f,us),...ops],{ink:YELLOW});loose('#a8926a',PLAIN,()=>block(f,-.04,f.long+.04,1,2.75,.08));loose(WHITE,PLAIN,()=>block(f,0,f.long,2.75,2.95,.1));cornice(f,e,WHITE,{out:.45});joints(f,3.4,e-1.1,us.map(c=>[c,3.1,2.4,5.4]),'#d3ab4f',.55)}
    const E0=96.5,E1=189.7,S=-33.35,N=-50.15,even=(l,n)=>Array.from({length:n},(_,i)=>l*(i+.5)/n)
    for(const [a,b] of [[107.9,133.4],[152.9,178.3]]){line(W('s',a,b,S),even(b-a,8));line(W('n',a,b,N),even(b-a,8))}
    for(const [a,b,c,d] of [[E0,107.9,-32.25,'w'],[178.3,E1,-32.75,'e']]){
      const f=W('s',a,b,c),m_=f.long/2;line(f,[m_-1.6,m_+1.6]);line(W('n',a,b,-48.7),[m_-3.4,m_+3.4]);const g=W(d,-48.7,c,d==='w'?E0:E1),q=g.long/2;line(g,[q-4.6,q+4.6],10,[...gothic(g,q,6.6,1.7,1.35,{kind:'round',ink:WHITE,rim:.28}),[g.at(q),2.3,'rect',1.9,3.5,.25,'wall']])
      loose(GREEN,PLAIN,()=>{block(g,q-.95,q+.95,2.3,5.8,-.15,-.24);for(const s of [-.48,.48])for(const h of [2.6,3.7,4.8])block(g,q+s-.32,q+s+.32,h,h+.85,-.1,-.2)});loose(WHITE,PLAIN,()=>block(g,q-1.35,q+1.35,5.95,6.2,.2))
      // Small gable of the end towards the yard.
      const t=13.3;u({ink:YELLOW,kind:PLASTER},()=>k.polygon([spot(f,.1,.02,10),spot(f,f.long-.1,.02,10),spot(f,m_,.02,t-.2)]));loose(WHITE,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,m_+s*(m_+.4),.25,10.1),spot(f,m_,.25,t),.6,.26)});roof([[spot(f,-.4,.4,10),spot(f,m_,.4,t+.1),spot(f,m_,-5,t+.1),spot(f,-.4,-2,10.4)],[spot(f,f.long+.4,.4,10),spot(f,m_,.4,t+.1),spot(f,m_,-5,t+.1),spot(f,f.long+.4,-2,10.4)]])
    }
    const e=10.05,A=[at(E0-.4,-33,e),at(E1+.4,-33,e),at(E1+.4,N-.4,e),at(E0-.4,N-.4,e)],r=[at(E0+8.6,-41,18.05),at(E1-8.6,-41,18.05)];roof([[A[0],A[1],r[1],r[0]],[A[2],A[3],r[0],r[1]],[A[1],A[2],r[1]],[A[3],A[0],r[0]]])
    for(const f of [W('s',E0,E1,S),W('n',E0,E1,N)])for(const q of [113.5,120.5,127.3,158.8,165.8,172.6]){const c=f.of(q),g=f.part(0,f.long,-2.4);loose('#8a8782',PLAIN,()=>{block(g,c-.7,c+.7,12.2,13.7,.3,-2);block(g,c-.9,c+.9,13.7,13.85,.45,-2.2)});loose('#333c44',GLASS,()=>block(g,c-.4,c+.4,12.45,13.45,.33,.2))}
    // Middle with an upper floor and gables to both sides.
    for(const [d,c,s] of [['s',-32.35,1],['n',-50.85,-1]]){const f=W(d,133.4,152.9,c),l=f.long,m_=l/2,us=even(l-3,5).map(q=>q+1.5),h=14.6;wall(f,h,[...tall(f,us),...some(f,us.map(q=>[q,10.6,1.15,1.7]),{bars:[2,3],ink:WHITE})],{ink:YELLOW});loose('#a8926a',PLAIN,()=>block(f,-.04,l+.04,1,2.75,.08));loose(WHITE,PLAIN,()=>{block(f,0,l,2.75,2.95,.1);block(f,-.1,l+.1,9.3,9.55,.22);block(f,-.1,l+.1,8.8,8.95,.1);for(const q of [.5,...even(l-3,5).slice(1).map(q=>q+1.5-(l-3)/10),l-.5])block(f,q-.35,q+.35,2.95,8.8,.1)});cornice(f,h,WHITE,{out:.5})
      u({ink:YELLOW,kind:PLASTER},()=>k.polygon([spot(f,.1,.02,h),spot(f,l-.1,.02,h),spot(f,m_,.02,18)]));loose(WHITE,PLAIN,()=>{for(const t of [-1,1])k.beam(spot(f,m_+t*(m_+.4),.3,h+.1),spot(f,m_,.3,18.25),.7,.28)});roof([[spot(f,-.4,.5,h),spot(f,m_,.5,18.3),spot(f,m_,-9,18.3),spot(f,-.4,-9,h)],[spot(f,l+.4,.5,h),spot(f,m_,.5,18.3),spot(f,m_,-9,18.3),spot(f,l+.4,-9,h)]])}
    for(const [d,c] of [['w',133.4],['e',152.9]]){const f=W(d,-50.85,-32.35,c);u({ink:YELLOW,kind:PLASTER},()=>front(k,f,[[0,9.6],[f.long,9.6],[f.long,14.6],[0,14.6]]))}
  }

  item(['Herrenhausen Palace','Schloss Herrenhausen'],['The summer palace of the Guelphs, refaced in a plain classical style by Georg Ludwig Friedrich Laves from 1819 to 1821. Bombs destroyed it in October 1943. It was built again from 2010 to 2013 with the old fronts and halls below the court.','Das Sommerschloss der Welfen, 1819 bis 1821 von Georg Ludwig Friedrich Laves schlicht klassizistisch verkleidet. Im Oktober 1943 zerstörten es Bomben. Von 2010 bis 2013 entstand es mit den alten Fassaden neu, mit Sälen unter dem Hof.'],palace)
  item(['Gallery','Galerie'],['Built from 1694 to 1698, first meant as an orangery and then turned into a banqueting hall. Its frescoes by Tommaso Giusti survived the war. The great hall was the scene of court life.','1694 bis 1698 gebaut, zuerst als Orangerie gedacht und dann zum Festsaal gemacht. Die Fresken von Tommaso Giusti überstanden den Krieg. Der große Saal war Schauplatz des Hoflebens.'],gallery)
  item(['Orangery','Orangerie'],['The orange trees have spent the winter here since 1723. The fronts date from the 19th century.','Seit 1723 überwintern hier die Orangenbäume. Die Fassaden stammen aus dem 19. Jahrhundert.'],orangery)
  gardens(k,ground,G,{m,scroll:{u,item,wall,roof,some,band,gothic},both,people,cornice})
}
export const castle={
  id:'herrenhausen',region:'herrenhausen',dem:'herrenhausen',name:['Herrenhausen: palace, Great Garden and park','Herrenhausen: Schloss, Großer Garten und Park'],place:['Germany','Deutschland'],spot:[9.69813,52.39092],zero:50,
  usual:2025,seed:5,reach:190,farthest:2600,haze:.0001,air:['#7fa8d2','#dbe4e8'],sun:[215,42],
  soil:{uGrass:'#5d7a3e',uDry:'#7d8a50',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#c9bda4'},land:(x,z,natural)=>natural,themes:[['A',['Germany','Deutschland']]],cuts:[],
  about:['Palace, Great Garden, Berggarten and Georgengarten stand together as today. Ground, trees and the heights of all buildings come from the official 3D survey of Lower Saxony; hedges, box scrolls, beds, ponds, ways and single trees were mapped one by one in OpenStreetMap. Palace, Gallery, Orangery, cascade, grotto, theatre and temples are drawn by hand after photographs, other houses are plain boxes with painted windows. The statues stand at their true places but are simplified, the railings of the bridges and the backs of the Gallery and Orangery are estimated. The rooms are not shown.','Schloss, Großer Garten, Berggarten und Georgengarten stehen zusammen da wie heute. Gelände, Bäume und die Höhen aller Gebäude stammen aus der amtlichen 3D-Vermessung Niedersachsens; Hecken, Buchsranken, Beete, Teiche, Wege und einzelne Bäume sind in OpenStreetMap Stück für Stück erfasst. Schloss, Galerie, Orangerie, Kaskade, Grotte, Theater und Tempel sind nach Fotografien von Hand gezeichnet, andere Häuser sind einfache Körper mit gemalten Fenstern. Die Statuen stehen an ihren wahren Orten, sind aber vereinfacht. Die Brückengeländer und die Rückseiten von Galerie und Orangerie sind geschätzt. Die Räume sind nicht gezeigt.'],
  // Circles [x, z, radius] without trees.
  lawns:[[59,-189,27],[14,766,8],[-391,700,8],[451.7,453.7,8]],
  stages:[[2025,['Today','Heute'],['The palace rebuilt by 2013 stands again at the head of the garden that Electress Sophie finished in 1714.','Das bis 2013 wieder aufgebaute Schloss steht erneut am Kopf des Gartens, den Kurfürstin Sophie 1714 vollendete.']]],
  home:[[-52,6,75],192,24,330],mini:{view:[[-28,7,-14],192,16,120],foot:1.1},cover:[[-40,4,30],186,23,270],table:[-20,30,118,192],
  sights:[
    [['Palace, garden side','Schloss, Gartenseite'],[-28,7,-14],192,13,105],
    [['Palace, court of honour','Schloss, Ehrenhof'],[-24,8,-40],12,13,75],
    [['Great Parterre','Großes Parterre'],[-52,3,95],192,33,200],
    [['Gallery','Galerie'],[112,9,8],192,10,85],
    [['Orangery','Orangerie'],[116,9,-36],192,33,105],
    [['Great Cascade','Große Kaskade'],[14,3,40],192,14,34],
    [['Grotto','Grotte'],[-85,3,16],192,12,34],
    [['Garden theatre','Gartentheater'],[73,3,150],192,24,78],
    [['Bell Fountain','Glockenfontäne'],[-60.5,2,134],20,9,48],
    [['Swan ponds','Schwanenteiche'],[-82,1,236],192,24,130],
    [['Great Fountain','Große Fontäne'],[-147,20,546],192,17,190],
    [['Corner temple','Ecktempel'],[13.9,7,765.9],192,14,34],
    [['Library Pavilion','Bibliothekspavillon'],[136,10,-106],170,14,42],
    [['Mausoleum','Mausoleum'],[69,8,-480],192,8,48],
    [['Leibniz Temple','Leibniztempel'],[451.7,7,453.7],200,8,32],
    [['Whole garden','Ganzer Garten'],[-110,0,380],192,42,900]],
  story:[
    ['Duke John Frederick had a summer palace built at Herrenhausen in the 1660s and 1670s. His sister-in-law Sophie, granddaughter of James I of England, made the garden the work of her life. From 1696 to 1714 Martin Charbonnier enlarged it for her to 50 hectares, framed by a canal after the Dutch example.','Herzog Johann Friedrich ließ in den 1660er und 1670er Jahren in Herrenhausen ein Sommerschloss errichten. Seine Schwägerin Sophie, Enkelin Jakobs I. von England, machte den Garten zu ihrem Lebenswerk. Von 1696 bis 1714 vergrößerte Martin Charbonnier ihn für sie auf 50 Hektar, eingefasst von einer Graft nach holländischem Vorbild.'],
    ['Sophie died in June 1714, weeks before Queen Anne, whom she would have followed on the British throne. Her son became King George I and moved to London. Because the court was gone, nobody modernised the garden, and so its baroque plan has survived.','Sophie starb im Juni 1714, wenige Wochen vor Königin Anne, der sie auf den britischen Thron gefolgt wäre. Ihr Sohn wurde König Georg I. und zog nach London. Weil der Hof fort war, modernisierte niemand den Garten, und so blieb sein barocker Plan erhalten.'],
    ['Bombs burned the palace down in October 1943. Only the cascade, the grotto and the garden stairs were left of it, while the Gallery beside it survived. The palace was rebuilt from 2010 to 2013 and holds a museum and conference rooms.','Im Oktober 1943 brannte das Schloss nach einem Bombenangriff nieder. Von ihm blieben nur Kaskade, Grotte und Gartentreppe, die Galerie daneben überstand den Krieg. Von 2010 bis 2013 wurde das Schloss neu errichtet, mit Museum und Tagungsräumen.']],
  sources:[['Herrenhausen Gardens, City of Hanover','https://herrenhaeuser-gaerten.hannover.de/Herrenhausen-erleben/Gro%C3%9Fer-Garten'],['Hannover Marketing: Library Pavilion and Leibniz Temple','https://www.visit-hannover.com/Sehensw%C3%BCrdigkeiten-Stadttouren/Stadttouren/Architekturpfad-Hannover/25.-Bibliothekspavillon'],['Welfenbund: the Mausoleum','https://welfenbund.de/welfenresidenzen/schloss-herrenhausen/das-mausoleum/'],['LGLN 2025, CC BY 4.0, changed: terrain, surface and building models','https://opengeodata.lgln.niedersachsen.de/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
  build
}
