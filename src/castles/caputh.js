import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,GLASS,IRON,PAVING,PLAIN,PLASTER,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs; outlines, eaves and ridges after the official models of Brandenburg, court and paths after the
// aerial picture. The palace has axes of its own: u east along the garden front from its middle, v towards the court. Heights are
// metres over 30: the ground lies at 3.
const CREAM='#f1e9d4',OCHRE='#dbb067',ROUGH='#d2a35c',TILE='#a25c47',BROWN='#3a2620',WHITE='#e9e4d8',STONE='#bdb5a4',SAND='#8b8274',BAR='#d8d0c4',H0=16.95
const C=.98737,S=-.15843,L=(u,v)=>[-2.9+u*C+v*S,-25.5-u*S+v*C],own=(x,z)=>[(x+2.9)*C-(z+25.5)*S,(x+2.9)*S+(z+25.5)*C],box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
/** A face of a house: looking n (garden), s (court), e or w, from a to b along the front or the depth, at c on the other axis. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
/** All houses drawn here, u0 to u1 and v0 to v1. */
const HOUSES=[[-17.2,17.2,-8,12.6],[-19.4,-11.8,12.2,20.2],[11.4,19.1,12.2,20.2],[-23.6,-19,15.8,23],[-28,-17.6,22.7,37.2],[17.8,28.7,27.6,53.2]]
/** Court and paths as rings of places in the aerial picture, 110 metres on 1500 dots. */
const map=ring=>ring.map(([a,b])=>[a*.07333-60,b*.07333-60]),YARD=map([[505,610],[500,340],[545,300],[552,185],[490,100],[430,-20],[455,-20],[520,110],[590,190],[680,250],[770,288],[870,298],[935,280],[985,235],[1030,130],[1085,-20],[1110,-20],[1070,110],[1045,200],[1055,240],[1165,240],[1100,330],[1055,400],[1050,640],[1065,800],[1125,850],[1130,960],[1105,1240],[900,1245],[870,1300],[780,1390],[770,1500],[720,1500],[710,1390],[660,1200],[620,1120],[600,1000],[540,950],[300,935],[250,900],[220,850],[0,775],[0,750],[215,825],[260,620],[320,560],[370,480],[430,400],[505,340],[500,600]])

function more(k,ground,p,data){
  const free=(u,v)=>!HOUSES.some(([a,b,c,d])=>u>a-2&&u<b+2&&v>c-2&&v<d+2)&&!(u>-17&&u<17&&v>12&&v<60)&&!(Math.abs(u)<26&&v>-60&&v<2)
  data.around.trees=data.around.trees.filter(([x,z])=>free(...own(x,z)))
  pave(data,YARD)
  const m=carpenter(k,{stone:STONE,trim:OCHRE,roof:TILE,dark:'#3b2a24'}),{loose,block,arch,balustrade}=m
  const {u,item,wall,roof,some,eaves,band}=scrollwork(k,m,ground,{wall:CREAM,trim:OCHRE,tile:TILE,slate:'#8f9493',pale:[BROWN]})
  const ledge=(a,b)=>loose('#7d3f33',TILES,()=>k.beam(a,b,.28,.16)),both=draw=>{draw(1);draw(-1)}
  const stack=(a,b,y0,y1,s=.62,t=.5)=>{u({ink:'#d8cfbc',kind:PLASTER,loose:'roof'},()=>k.solid(box(a-s,a+s,b-t,b+t).reverse(),y0,y1));loose('#8d8577',PLAIN,()=>k.solid(box(a-s*1.08,a+s*1.08,b-t*1.1,b+t*1.1).reverse(),y1,y1+.12))}
  /** A roof hipped on all sides: eaves e, ridge t between ends that lie i metres inside. */
  const hipped=(a,b,c,d,e,t,o=.35)=>{const w=b-a,h=d-c,r=Math.min(w,h)/2,wide=w>=h,m0=wide?[a+r,(c+d)/2]:[(a+b)/2,c+r],m1=wide?[b-r,(c+d)/2]:[(a+b)/2,d-r],q=[at(a-o,c-o,e),at(b+o,c-o,e),at(b+o,d+o,e),at(a-o,d+o,e)],[g,j]=[m0,m1].map(v=>at(...v,t)),flat=Math.abs(w-h)<.3
    roof(flat?[[q[0],q[1],g],[q[1],q[2],g],[q[2],q[3],g],[q[3],q[0],g]]:wide?[[q[0],q[1],j,g],[q[1],q[2],j],[q[2],q[3],g,j],[q[3],q[0],g]]:[[q[0],q[1],g],[q[1],q[2],j,g],[q[2],q[3],j],[q[3],q[0],g,j]]);if(!flat)ledge(g,j);for(const [n,v] of wide?[[0,g],[3,g],[1,j],[2,j]]:[[0,g],[1,g],[2,j],[3,j]])ledge(q[n],v)}
  /** A sunk or raised field of rough ochre plaster with its cream border. */
  const field=(f,c,y0,y1,w,rim=.16)=>{loose(OCHRE,PLAIN,()=>block(f,c-w/2-rim-.05,c+w/2+rim+.05,y0-rim-.05,y1+rim+.05,.02));loose(CREAM,PLAIN,()=>block(f,c-w/2-rim,c+w/2+rim,y0-rim,y1+rim,.035));loose(ROUGH,PLASTER,()=>block(f,c-w/2,c+w/2,y0,y1,.06))}
  const curl=(f,pts,w=.07,ink=OCHRE)=>loose(ink,PLAIN,()=>{for(let i=1;i<pts.length;i++)k.beam(spot(f,pts[i-1][0],.05,pts[i-1][1]),spot(f,pts[i][0],.05,pts[i][1]),.07,w)})
  /** A tall window: dark bars, the lower shutters open, ochre frame with scrolls above and an apron below. */
  const tall=(f,c,{shut=true,scroll=true,y=6.15,h=2.5,w=1.28}={})=>{
    loose(OCHRE,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.14)-.14,c+s*(w/2+.14)+.14,y-.12,y+h+.24,.09);block(f,c-w/2-.28,c+w/2+.28,y+h,y+h+.24,.09);block(f,c-w/2-.3,c+w/2+.3,y-.2,y-.06,.14);if(scroll){block(f,c-w/2-.26,c+w/2+.26,y-.5,y-.44,.05);block(f,c-.5,c+.5,y+h+.34,y+h+.56,.07);block(f,c-.22,c+.22,y+h+.3,y+h+.66,.11);for(const s of [-1,1])block(f,c+s*(w/2+.23)-.03,c+s*(w/2+.23)+.03,y-.5,y-.2,.05)}})
    if(scroll)for(const s of [-1,1]){curl(f,[[.62,.72],[.72,.52],[.92,.5],[1.05,.36],[1.05,0],[.98,-.2]].map(([a,b])=>[c+s*a,y+h+b-.1]));curl(f,[[.62,-.44],[.5,-.52],[.25,-.42],[0,-.5]].map(([a,b])=>[c+s*a,y+b]))}
    loose(BROWN,WOOD,()=>{const e=y+h*.49;block(f,c-w/2,c+w/2,e-.06,e+.06,-.12,-.3);block(f,c-.05,c+.05,y,y+h,-.12,-.3);for(const s of [-1,1])block(f,c+s*(w/2-.04)-.04,c+s*(w/2-.04)+.04,y,y+h,-.12,-.3);if(shut)for(const s of [-1,1]){block(f,c+s*(w/2+.32)-.3,c+s*(w/2+.32)+.3,y,y+h*.48,.16,.1);block(f,c+s*(w/2+.32)-.2,c+s*(w/2+.32)+.2,y+.12,y+h*.48-.12,.19,.1)}});return some(f,[[c,y,w,h]],{bars:[4,6,BAR],ink:BROWN,frame:0,deep:.32})}
  /** A low window of the ground floor with two shutters, a fan of joints above. */
  const low=(f,c)=>{loose(BROWN,WOOD,()=>{for(const s of [-1,1]){block(f,c+s*.95-.3,c+s*.95+.3,3.38,4.5,.14,.06);for(const y of [3.5,3.98])block(f,c+s*.95-.21,c+s*.95+.21,y,y+.4,.17,.1)}block(f,c-.05,c+.05,3.4,4.5,-.12,-.28)});loose('#b98639',PLAIN,()=>{for(const t of [-.8,-.4,0,.4,.8])k.beam(spot(f,c+t*.7,.02,4.56),spot(f,c+t*1.05,.02,5.05),.035,.03)});return some(f,[[c,3.4,1.25,1.1]],{bars:[4,3,BAR],ink:BROWN,frame:.06,deep:.3})}
  /** The ground floor in ochre with its joints; gaps: [middle, width]. */
  const base=(f,gaps=[])=>{const list=[];let a=0;for(const [c,w] of [...gaps.slice().sort((q,r)=>q[0]-r[0]),[f.long+5,10]]){const b=Math.min(f.long,c-w/2);if(b-a>.1)list.push([a,b]);a=c+w/2}loose(OCHRE,PLASTER,()=>{for(const [a,b] of list)block(f,a,b,1.6,4.58,.03);block(f,0,f.long,4.58,5.1,.03)});loose('#b98639',PLAIN,()=>{for(let y=3.2;y<5.1;y+=.31)for(const [a,b] of list)block(f,a,b,y,y+.035,.036)});loose(OCHRE,PLAIN,()=>{block(f,-.05,f.long+.05,5.08,5.3,.12);block(f,-.02,f.long+.02,1.6,3.12,.09)})}
  /** The main cornice with its course of tiles; the wall above stands back. */
  const cornice=(f,y=9.4)=>{loose(OCHRE,PLAIN,()=>{block(f,-.03,f.long+.03,y-.12,y,.06);block(f,-.12,f.long+.12,y,y+.18,.2);block(f,-.3,f.long+.3,y+.18,y+.4,.42)});loose(TILE,TILES,()=>block(f,-.42,f.long+.42,y+.4,y+.46,.52,-.4));roof([[spot(f,-.42,.54,y+.46),spot(f,f.long+.42,.54,y+.46),spot(f,f.long+.1,-.36,y+.68),spot(f,-.1,-.36,y+.68)]])}
  /** The low wall under the roof: pairs of flat posts and ochre fields between. */
  const attic=(f,posts,fields,y0=9.9,y1=11.2,w=1.5)=>{loose(CREAM,PLAIN,()=>{for(const c of posts){block(f,c-.32,c+.32,y0,y1-.15,.07);block(f,c-.2,c+.2,y0,y1-.15,.12)}block(f,0,f.long,y0,y0+.18,.1)});for(const [c,b=w] of fields)loose(ROUGH,PLASTER,()=>block(f,c-b/2,c+b/2,y0+.38,y1-.32,.03));loose(OCHRE,PLAIN,()=>{block(f,-.08,f.long+.08,y1-.16,y1-.04,.14);block(f,-.2,f.long+.2,y1-.04,y1+.08,.3)})}
  /** Walls of a smaller house, two rows of windows at the places us, ochre ground floor. */
  const house=(f,us,{y1=9.4,high=true}={})=>{wall(f,y1,us.flatMap(q=>[...tall(f,q,{scroll:false,y:6.2,h:high?2.3:1.9,w:1.15}),...low(f,q)]));base(f,us.map(q=>[q,1.4]))}
  const E=11.2

  item(['Palace','Schloss'],['The Great Elector bought the house in 1671 and gave it to his second wife Dorothea, who had it richly decorated.','Der Große Kurfürst kaufte das Haus 1671 und schenkte es seiner zweiten Frau Dorothea, die es reich ausstatten ließ.'],palace)
  item(['Double stairs','Doppeltreppe'],['Two curved flights lead from the garden up to the main floor.','Zwei geschwungene Läufe führen vom Garten zum Hauptgeschoss.'],stairs)
  item(['Corner pavilions','Eckpavillons'],['Two square pavilions frame the court side of the palace.','Zwei quadratische Pavillons rahmen die Hofseite des Schlosses.'],()=>both(pavilion))
  item(['West wing','Westflügel'],['A curved passage joins it to the western pavilion.','Ein gerundeter Gang verbindet ihn mit dem westlichen Pavillon.'],kitchen)
  item(['Guest house','Logierhaus'],['The long house on the east side of the court holds the ticket office, the museum shop and the tourist information.','Das lange Haus an der Ostseite des Hofes beherbergt Schlosskasse, Museumsladen und Tourismusinformation.'],lodging)
  item(['Court and gate','Hof und Tor'],['Curved walls lead from the village street to the court.','Geschwungene Mauern führen von der Dorfstraße in den Hof.'],court)

  function palace(){
    const us=[3.87,7,10.2,13.4],ps=[2.75,5.45,8.6,11.8,14.95],A=.35,H=16.95
    both(s=>{
      const G=s>0?W('n',2.5,H,0):W('n',-H,-2.5,0),g=q=>G.of(s*q),B=s>0?W('n',2.5,H-A,A):W('n',A-H,-2.5,A)
      wall(G,9.5,[...us.flatMap(q=>tall(G,g(q))),...us.slice(1).flatMap(q=>low(G,g(q)))]);base(G,us.slice(1).map(q=>[g(q),1.4]));for(const q of ps)field(G,g(q),6.2,8.5,q<3?.3:.48,q<3?.05:.16);cornice(G)
      u({ink:CREAM,kind:PLASTER},()=>front(k,B,[[0,9.3],[B.long,9.3],[B.long,E],[0,E]]));attic(B,[2.95,5.45,8.6,11.8,14.75,16.25].map(q=>B.of(s*q)),us.map(q=>[B.of(s*q)]))
      // The ends of the house, with three windows each.
      const X=W(s>0?'e':'w',0,12.4,s*H),x=[2.6,6.2,9.8].map(X.of),Y=W(s>0?'e':'w',A,12.4-A,s*(H-A));wall(X,9.5,x.flatMap(q=>[...tall(X,q),...low(X,q)]));base(X,x.map(q=>[q,1.4]));for(const q of [.85,4.4,8,11.55])field(X,X.of(q),6.2,8.5,.48);cornice(X);u({ink:CREAM,kind:PLASTER},()=>front(k,Y,[[0,9.3],[Y.long,9.3],[Y.long,E],[0,E]]));attic(Y,[.8,4.4,8,11.6].map(Y.of),x.map(q=>[q-A]))
    })
    // Middle of the garden front, a metre before the rest, with the door of the hall.
    const M=W('n',-2.5,2.5,-1),c=2.5,B=W('n',-2.25,2.25,-.72);loose(BROWN,WOOD,()=>{block(M,c-.83,c+.83,7.92,8.06,-.1,-.3);for(const q of [-.06,.06])block(M,c+q-.05,c+q+.05,5.55,7.95,-.12,-.3)})
    wall(M,9.7,[[M.at(c),5.55,'round',1.66,3.36,.45,'pane'],...[[M.at(c),3,'round',1.2,1.75,.5,'dark']]]);loose(BAR,PLAIN,()=>{for(const q of [-.42,.42])block(M,c+q-.02,c+q+.02,6.3,8.7,-.36,-.42);for(const y of [6.3,6.85,7.4])block(M,c-.8,c+.8,y,y+.04,-.36,-.42)})
    loose(OCHRE,PLAIN,()=>{arch(M,c,5.55,8.08,.84,.3,.14,14);arch(M,c,5.55,8.08,1.14,.07,.2,14)});for(let i=-3;i<=3;i++){const t=Math.PI/2-i*.2,r=1.18;curl(M,[[c+Math.cos(t)*r,8.08+Math.sin(t)*r],[c+Math.cos(t-Math.sign(i)*.05)*(r+.24),8.08+Math.sin(t)*(r+.26)],[c+Math.cos(t-Math.sign(i)*.16)*(r+.42-Math.abs(i)*.05),8.08+Math.sin(t-Math.abs(i)*.03)*(r+.42-Math.abs(i)*.05)]],.09)}
    for(const q of [-1.72,1.72])field(M,c+q,6.2,8.6,.45);base(M,[[c,1.9]]);cornice(M,9.68);for(const d of ['e','w'])for(const f of [W(d,-1,.4,d==='e'?2.5:-2.5)]){wall(f,9.8);base(f);cornice(f,9.68)}
    const T=11.85;u({ink:CREAM,kind:PLASTER},()=>{front(k,B,[[0,9.6],[4.5,9.6],[4.5,T],[0,T]]);for(const d of ['e','w'])front(k,W(d,-.72,1.6,d==='e'?2.25:-2.25),[[0,9.6],[2.32,9.6],[2.32,T],[0,T]])});attic(B,[.2,1.15,3.35,4.3],[[.68,.6],[2.25,1.75],[3.82,.6]],10.25,T);for(const d of ['e','w']){const f=W(d,-.72,.7,d==='e'?2.25:-2.25);loose(OCHRE,PLAIN,()=>{block(f,-.08,f.long,T-.16,T-.04,.14);block(f,-.2,f.long,T-.04,T+.08,.3)})}
    const q=[at(-2.6,-1.08,T+.08),at(2.6,-1.08,T+.08),at(2.6,1.7,T+.08),at(-2.6,1.7,T+.08)],r=[at(0,1.3,13.2),at(0,3.2,13.2)];roof([[q[0],q[1],r[0]],[q[1],q[2],r[1],r[0]],[q[3],q[0],r[0],r[1]]]);for(const [a,b] of [[q[0],r[0]],[q[1],r[0]],[r[0],r[1]]])ledge(a,b)
    // Court front between the pavilions.
    const K=W('s',-H,H,12.4),D=W('s',A-H,H-A,12.4-A),w=[-10,-6.9,-3.7,3.7,6.9,10].map(K.of),z=K.of(0);wall(K,9.5,[...w.flatMap(q=>[...tall(K,q,{scroll:false}),...low(K,q)]),...tall(K,z,{shut:false,scroll:false}),[K.at(z),2.9,'round',1.5,2.05,.4,'door']]);base(K,[...w.map(q=>[q,1.4]),[z,1.5]]);cornice(K);for(const q of [-8.45,-5.3,-1.9,1.9,5.3,8.45])field(K,K.of(q),6.2,8.5,.48);u({ink:CREAM,kind:PLASTER},()=>front(k,D,[[0,9.3],[D.long,9.3],[D.long,E],[0,E]]));attic(D,[-8.45,-5.3,-1.9,1.9,5.3,8.45].map(D.of),[-10,-6.9,-3.7,0,3.7,6.9,10].map(q=>[D.of(q)]));loose(STONE,PLAIN,()=>{arch(K,z,2.9,4.2,.76,.2,.12,10);block(K,z-1.3,z+1.3,2.7,2.95,.9)})
    // The great roof.
    const e=E+.07,t=18.3,o=-.06,R=[at(-H-o,-o,e),at(H+o,-o,e),at(H+o,12.4+o,e),at(-H-o,12.4+o,e)],i=at(-10.8,6.2,t),j=at(10.8,6.2,t);roof([[R[0],R[1],j,i],[R[1],R[2],j],[R[2],R[3],i,j],[R[3],R[0],i]]);for(const [a,b] of [[i,j],[R[0],i],[R[3],i],[R[1],j],[R[2],j]])ledge(a,b);stack(-7.8,6.1,17.2,19.4,.65,.55);stack(7.35,6.1,17.2,19.4,.65,.55)
  }

  function stairs(){
    const y1=5.5,y0=3.05,n=15,BRICK='#cba768'
    // The landing over its brick arch.
    const P=W('n',-2.35,2.35,-4.6),c=2.35;u({ink:BRICK,kind:PLASTER,loose:true},()=>{front(k,P,[[0,1.6],[4.7,1.6],[4.7,y1-.15],[0,y1-.15]],[[P.at(c),2.9,'round',1.25,1.85,1.6,'dark']]);for(const d of ['e','w'])front(k,W(d,-4.6,-1,d==='e'?2.35:-2.35),[[0,1.6],[3.6,1.6],[3.6,y1-.15],[0,y1-.15]])})
    loose(OCHRE,PLAIN,()=>arch(P,c,2.9,4.12,.64,.16,.06,12));loose('#2c2a2a',IRON,()=>{for(let q=-.5;q<.6;q+=.2)k.beam(spot(P,c+q,-.2,2.95),spot(P,c+q,-.2,4.1),.03,.03);k.beam(spot(P,c-.6,-.2,4.05),spot(P,c+.6,-.2,4.05),.04,.04)})
    u({ink:SAND,kind:PAVING,loose:true},()=>k.solid(box(-2.5,2.5,-4.75,-.9).reverse(),y1-.15,y1));balustrade(P,.35,4.35,y1,{h:1.05,every:4,step:.27,out:-.1,ink:WHITE,pier:.5});loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){block(P,c+s*2.05-.32,c+s*2.05+.32,y1,y1+1.05,.02,-.55);block(P,c+s*2.05-.36,c+s*2.05+.36,y1+1.05,y1+1.15,.06,-.6)}});loose(STONE,PLAIN,()=>{const [x,z]=P.at(c,.1);k.cone(x,z,.14,.17,4.95,5.15,7);k.cone(x,z,.17,.08,5.15,5.32,7)})
    // Two flights that curve in from the garden, between a sloping wall and steps of pedestals with flowers.
    both(s=>{
      const way=t=>{const a=t*Math.PI/2,x=2.35+3.2*Math.cos(a),v=-7.6+5.1*Math.sin(a);return [x,v,Math.cos(a),Math.sin(a)*.65]},edge=(t,w)=>{const [x,v,a,b]=way(t),l=Math.hypot(a,b);return [s*(x+a/l*w),v+b/l*w]},half=1.05
      for(let i=0;i<n;i++){const a=i/n*.98,b=1,y=y0+(y1-y0)*(i+1)/n,j=(i+1)/n*.98,ring=[edge(a,half),edge(j,half),edge(j,-half),edge(a,-half)].map(q=>L(...q));u({ink:SAND,kind:PAVING,loose:true},()=>k.solid(s>0?ring:ring.reverse(),y0-1,y))}
      for(let i=0;i<2;i++){const r=[[-1.9+i*.3,-.9+i*.35],[1.9-i*.3,-.9+i*.35],[1.5-i*.2,.2],[-1.5+i*.2,.2]].map(([a,b])=>L(s*5.55+a,-7.6+b));u({ink:SAND,kind:PAVING,loose:true},()=>k.solid(r.reverse(),y0-.6,y0-.02+i*.14))}
      const pts=Array.from({length:13},(_,i)=>{const t=-.02+i/12*1.0,[a,v]=edge(t,half+.18);return [a,v,y0+.55+(y1-y0+.45)*Math.max(0,t)**.85]});for(let i=1;i<pts.length;i++){const [p,q]=[pts[i-1],pts[i]],l=s>0?F(L(q[0],q[1]),L(p[0],p[1])):F(L(p[0],p[1]),L(q[0],q[1])),[ya,yb]=s>0?[q[2],p[2]]:[p[2],q[2]];for(const f of [l,F(l.at(l.long,-.34),l.at(0,-.34))]){const [a,b]=f===l?[ya,yb]:[yb,ya];u({ink:BRICK,kind:PLASTER,loose:true},()=>front(k,f,[[0,1.8],[l.long,1.8],[l.long,b],[0,a]]))}loose('#7d7568',ASHLAR,()=>k.beam(spot(l,-.03,-.17,ya+.06),spot(l,l.long+.03,-.17,yb+.06),.5,.14))}
      {const [a,v,y]=pts[0];u({ink:BRICK,kind:PLASTER,loose:true},()=>k.solid(box(s*(Math.abs(a)-.24)-.28,s*(Math.abs(a)-.24)+.28,v-.3,v+.25).reverse(),1.8,y+.1));loose('#7d7568',ASHLAR,()=>k.solid(box(s*(Math.abs(a)-.24)-.34,s*(Math.abs(a)-.24)+.34,v-.36,v+.3).reverse(),y+.1,y+.24))}
      for(let i=0;i<4;i++){const t=.1+i*.25,[a,v]=edge(t,-half-.3),y=y0+.85+i*.72,b=.34;u({ink:BRICK,kind:PLASTER,loose:true},()=>k.solid(box(a-b,a+b,v-b,v+b).reverse(),1.8,y));loose('#7d7568',ASHLAR,()=>k.solid(box(a-b*1.15,a+b*1.15,v-b*1.15,v+b*1.15).reverse(),y,y+.1));loose('#a4573a',PLAIN,()=>k.solid(box(a-.26,a+.26,v-.26,v+.26).reverse(),y+.1,y+.46));const [x,z]=L(a,v);loose('#5f7a45',PLAIN,()=>k.cone(x,z,.24,.42,y+.44,y+.75,7));loose(['#d9a7b8','#e7e0d2'][i&1],PLAIN,()=>k.cone(x,z,.4,.12,y+.75,y+.98,7))}
    })
  }

  function pavilion(s){
    const a=s>0?11.5:-19.1,b=s>0?18.9:-11.95,n=12.4,d=19.95,r=.3,parts=[['s',a,b,d],['e',n,d,b],['w',n,d,a]];for(const [q,x,y,c] of [...parts,...s>0?[['n',H0,b,n]]:[['n',a,-H0,n]]]){const f=W(q,x,y,c);if(f.long<3){wall(f,9.5);base(f);cornice(f)}else{house(f,[f.long*.27,f.long*.73],{y1:9.5});for(const t of [.5])field(f,f.long*t,6.2,8.5,.48);cornice(f)}}
    for(const [q,x,y,c] of [['s',a+r,b-r,d-r],['e',n,d-r,b-r],['w',n,d-r,a+r],['n',s>0?H0:a+r,s>0?b-r:-H0,n+r]]){const f=W(q,x,y,c);u({ink:CREAM,kind:PLASTER},()=>front(k,f,[[0,9.3],[f.long,9.3],[f.long,E],[0,E]]));attic(f,f.long>3?[.3,f.long/2,f.long-.3]:[],f.long>3?[[f.long*.27],[f.long*.73]]:[])}
    hipped(a,b,n,d,E+.08,15.55,-.1);const m=(a+b)/2;stack(m,(n+d)/2,14.6,16.5,.6,.6)
  }

  function kitchen(){
    // The rounded passage beside the pavilion.
    const y=9.6,ring=[[-19.1,16.1],[-21,16.2],[-22.4,16.8],[-23.2,18],[-23.4,19.6],[-23.4,22.9]];for(let i=1;i<ring.length;i++){const f=F(L(...ring[i-1]),L(...ring[i]));wall(f,y,i===5?tall(f,f.long/2,{scroll:false,h:1.9,shut:false,w:1}):[]);base(f);eaves(f,y,{ink:OCHRE,h:.25})}const I=W('e',20,22.9,-19.3);wall(I,y,[[I.at(1.5),3,'round',1.2,2.4,.35,'door']]);base(I,[[1.5,1.2]])
    const t=11.2,g=[at(-21.2,18.3,t),at(-21.2,22.9,t),at(-19.1,18.3,t)],o=.3,q=ring.map(([a,b],i)=>{const [c,d]=[-20.2,20];const l=Math.hypot(a-c,b-d);return at(a+(i?(a-c)/l*o:0),b+(i<5?(b-d)/l*o:0),y+.02)});roof([[q[0],g[2],g[0],q[1]].reverse(),[q[1],q[2],g[0]].reverse(),[q[2],q[3],g[0]].reverse(),[q[3],q[4],g[0]].reverse(),[q[4],q[5],g[1],g[0]].reverse(),[at(-19,20,y+.02),at(-19,22.9,y+.02),g[1],g[0]].reverse(),[at(-19,20,y+.02),g[0],g[2]].reverse()].map(r=>{const [a,b,c]=r,n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);return n>0?r:r.reverse()}))
    // The wing itself with dormers on three sides.
    const a=-27.7,b=-17.8,c=22.9,d=37,E1=10.9,R=14.05;for(const [q,x,z,e,n] of [['e',c,d,b,4],['w',c,d,a,4],['s',a,b,d,3],['n',a,b,c,3]]){const f=W(q,x,z,e),us=Array.from({length:n},(_,i)=>f.long*(i+.5)/n);if(q==='n'){wall(f,E1);base(f)}else{house(f,us,{y1:E1});if(q==='e')loose(OCHRE,PLAIN,()=>block(f,0,f.long,9.2,9.35,.06))}eaves(f,E1,{ink:OCHRE,h:.4})}hipped(a,b,c,d,E1+.05,R);stack(-22.8,29.3,13.4,15.4,.5,.5)
    const hat=(f,q)=>{const g=f.part(0,f.long,-1.1);u({ink:CREAM,kind:PLASTER,loose:'roof'},()=>k.solid([g.at(q-.55),g.at(q+.55),g.at(q+.55,-2.4),g.at(q-.55,-2.4)],E1+.3,E1+1.95));loose('#3c4850',GLASS,()=>block(g,q-.36,q+.36,E1+1,E1+1.8,.03));loose(BROWN,PLAIN,()=>{block(g,q-.03,q+.03,E1+1,E1+1.8,.06);block(g,q-.36,q+.36,E1+1.38,E1+1.43,.06)});loose('#8f8b86',PLAIN,()=>block(g,q-.72,q+.72,E1+1.95,E1+2.06,.22,-2.6))};for(const v of [25.2,28.6,32.2,35])hat(W('w',c,d,a),W('w',c,d,a).of(v));for(const v of [26,30.4,34.2])hat(W('e',c,d,b),W('e',c,d,b).of(v));for(const w of [-24.4,-21.1])hat(W('s',a,b,d),W('s',a,b,d).of(w))
  }

  function lodging(){
    const a=18,b=28.4,c=27.8,d=50,e=7.4,h=10.05,t=12.6,m=(a+b)/2,slope=(t-e)/(m-a),i=(h-e)/slope,X=W('w',c,d,a),Y=W('e',c,d,b),N=W('n',a,b,c),Q=W('s',a,b,d),pl={frame:.14,ink:OCHRE,bars:[2,4,BAR]},us=[2.2,5,7.8,13.6,16.6,19.6]
    wall(X,e,[...us.flatMap(q=>some(X,[[q,4.3,1,1.6]],pl)),...[10.7].flatMap(q=>[[X.at(q),3.1,'rect',1.5,2.7,.3,'door']])]);wall(Y,e,[2.6,6.4,10.2,14,17.8].flatMap(q=>some(Y,[[q,4.3,1,1.6]],pl)));for(const f of [X,Y])eaves(f,e,{ink:OCHRE,h:.3});loose(OCHRE,PLAIN,()=>{block(X,9.85,9.98,3.1,5.95,.08);block(X,11.42,11.55,3.1,5.95,.08);block(X,9.85,11.55,5.8,5.95,.08)})
    for(const f of [N,Q]){const w=f.long;u({ink:CREAM,kind:PLASTER},()=>front(k,f,[[0,1.6],[w,1.6],[w,e],[w-i,h],[i,h],[0,e]],[...some(f,[[2.4,4.3,1,1.6],[8,4.3,1,1.6],[3.7,7.7,.9,1.35],[6.7,7.7,.9,1.35]],pl)]))}for(const f of [N,Q,X,Y])loose('#c9b896',PLAIN,()=>block(f,-.03,f.long+.03,1.6,3.5,.06))
    const o=.35,l=e-o*slope,p=(u,v,y)=>at(u,v,y),n0=c+(t-h)/1.05,n1=d-(t-h)/1.05;roof([[p(a-o,d+o,l),p(a-o,c-o,l),p(a+i,c-o,h),p(m,n0,t),p(m,n1,t),p(a+i,d+o,h)],[p(b+o,c-o,l),p(b+o,d+o,l),p(b-i,d+o,h),p(m,n1,t),p(m,n0,t),p(b-i,c-o,h)]].flatMap(([A,B,C1,D,G,H])=>[[A,B,C1,H],[H,C1,D,G]]),'#bd6a48');roof([[p(a+i-.1,c-o,h-.1),p(b-i+.1,c-o,h-.1),p(m,n0,t)],[p(b-i+.1,d+o,h-.1),p(a+i-.1,d+o,h-.1),p(m,n1,t)]],'#bd6a48');ledge(p(m,n0,t+.04),p(m,n1,t+.04));stack(m,34,11.6,13.6,.4,.4);stack(m,43.5,11.6,13.6,.4,.4)
    // The low addition at the southern end, umbrellas and tables before the café.
    for(const [q,x,z,f] of [['w',50,53,20.2],['e',50,53,28.4],['s',20.2,28.4,53]]){const w=W(q,x,z,f);wall(w,6.8,w.long>5?some(w,[[2,4.2,1,1.4],[6,4.2,1,1.4]],pl):[])}roof([[at(20,53.3,6.7),at(28.7,53.3,6.7),at(28.7,50,8.6),at(20,50,8.6)]],'#bd6a48')
    for(const [x,z] of map([[865,1030],[890,1000],[880,1055],[865,1105],[890,1080]])){const y=ground(x,z);loose('#efe9da',PLAIN,()=>k.cone(x,z,1.15,.05,y+2.1,y+2.6,8));loose('#8a7a60',WOOD,()=>{k.cone(x,z,.04,.04,y,y+2.1,4);k.cone(x,z,.5,.5,y+.68,y+.74,8)})}
  }

  function court(){
    // Curved walls with the gate to the village.
    const l=map([[572,1350],[612,1378],[655,1392],[700,1396]]),r=map([[766,1398],[810,1395],[850,1384],[882,1366]]);for(const g of [l,r])for(let i=1;i<g.length;i++){const f=F(g[i-1],g[i]),y=Math.min(ground(...g[i-1]),ground(...g[i]));u({ink:'#e3d8bd',kind:PLASTER,loose:true},()=>k.solid([f.at(0,.16),f.at(f.long,.16),f.at(f.long,-.16),f.at(0,-.16)],y-.6,y+1.7));loose(TILE,TILES,()=>k.solid([f.at(-.05,.28),f.at(f.long+.05,.28),f.at(f.long+.05,-.28),f.at(-.05,-.28)],y+1.7,y+1.86))}
    for(const [x,z] of [l[3],r[0]]){const y=ground(x,z);u({ink:'#e3d8bd',kind:PLASTER,loose:true},()=>k.solid(arc(x,z,.55,54,414,4).reverse(),y-.6,y+2.5));loose(STONE,PLAIN,()=>{k.solid(arc(x,z,.68,54,414,4).reverse(),y+2.5,y+2.68);k.cone(x,z,.2,.3,y+2.68,y+2.9,8);k.cone(x,z,.3,.1,y+2.9,y+3.25,8)})}
    // Two clipped trees in the court.
    for(const [a,b] of [[655,845],[787,860]]){const [q]=map([[a,b]]);p.tree(...q,{kind:'round',h:6,ink:'#5c7340'})}
    const bench=(a,v)=>{const [x,z]=L(a,v),y=ground(x,z),f=W('s',a-.9,a+.9,v);loose('#8d8a68',WOOD,()=>{block(f,0,1.8,y+.42,y+.48,.5,0);block(f,0,1.8,y+.6,y+.95,.04,0);for(const q of [.1,1.7])block(f,q-.04,q+.04,y,y+.6,.5,0)})};bench(-5.3,13.1);bench(5.3,13.1)
  }
}

export const castle=surveyed({
  id:'caputh',name:['Caputh Palace','Schloss Caputh'],place:['Germany','Deutschland'],spot:[13.0002,52.3490],zero:30,survey:250,reach:250,park:150,office:'bb',more,
  clear:(x,z)=>{const [u,v]=own(x,z);return u>-28&&u<28&&v>-60&&v<2||u>-19&&u<19&&v>0&&v<62||HOUSES.some(([a,b,c,d])=>u>a-3&&u<b+3&&v>c-3&&v<d+3)},
  look:{loose:true,wall:['#ece4d2',PLASTER],roof:['#a4553f',TILES],openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const q=b.foot[0].map(o=>own(...o)),n=q.length,u=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(HOUSES.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d))b.skip=true}return []}},
  home:[at(0,-1,8),336,10,48],mini:{view:[at(0,8,8),335,24,80],foot:3},table:[...L(0,14),48,351],
  about:['Outlines, eaves, ridges and ground come from the official 3D survey of Brandenburg, the court and the paths from its aerial picture. Windows, frames, panels, cornices and the double stairs of the garden front are drawn by hand after photographs by the palace foundation. No good photographs were found of the court side, the west wing and the back of the guest house, so windows and doors there are estimates, and so are the curved walls at the gate. The survey was flown without leaves and missed many trees: the trees of the park are placed freely, and some before the garden front are left out so that it can be seen. The ornament is simplified and the rooms are not shown.','Umrisse, Traufen, Firste und Gelände stammen aus der amtlichen 3D-Vermessung von Brandenburg, Hof und Wege aus deren Luftbild. Fenster, Rahmen, Putzfelder, Gesimse und die Doppeltreppe der Gartenseite sind von Hand nach Fotografien der Schlösserstiftung gezeichnet. Von der Hofseite, dem Westflügel und der Rückseite des Logierhauses fanden sich keine guten Fotografien, dort sind Fenster und Türen geschätzt, ebenso die geschwungenen Mauern am Tor. Der Flug fand ohne Laub statt und erfasste viele Bäume nicht: Die Bäume im Park sind frei gesetzt, und einige vor der Gartenseite fehlen, damit sie zu sehen ist. Der Schmuck ist vereinfacht, die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The palace with its court, wings and guest house in the park by the Havel.','Das Schloss mit Hof, Flügeln und Logierhaus im Park an der Havel.']]],
  sights:[[['Garden front','Gartenseite'],at(0,0,8),351,8,40],[['Double stairs','Doppeltreppe'],at(0,-4,6),336,14,19],[['Window frames','Fensterrahmen'],at(8.5,0,7),340,3,13],[['The court','Der Hof'],at(0,20,6),172,18,48],[['Corner pavilion','Eckpavillon'],at(15,16,8),215,10,26],[['West wing','Westflügel'],at(-20,26,8),110,16,36],[['Guest house','Logierhaus'],at(20,40,7),250,14,32],[['From above','Von oben'],at(0,20,4),200,46,105]],
  story:[['As early as the 16th century Electress Katharina had a summer residence in Caputh, with vineyard, ponds and livestock. The house was destroyed in the Thirty Years’ War. In 1662 Philipp de Chièze, quartermaster of the elector, built it anew with a terraced baroque garden.','Schon im 16. Jahrhundert hatte Kurfürstin Katharina in Caputh einen Sommersitz mit Weinberg, Teichen und Viehzucht. Das Haus wurde im Dreißigjährigen Krieg zerstört. 1662 baute es Philipp de Chièze, Generalquartiermeister des Kurfürsten, neu auf und legte einen Barockgarten mit Terrassen an.'],
    ['In 1671 the Great Elector Frederick William bought the estate and gave it to his second wife Dorothea. The painted and stuccoed ceilings of her time survive in almost every room. It is the only palace from the days of the Great Elector left in the landscape around Potsdam.','1671 kaufte der Große Kurfürst Friedrich Wilhelm das Gut und schenkte es seiner zweiten Frau Dorothea. Die gemalten und stuckierten Decken ihrer Zeit sind in fast allen Räumen erhalten. Es ist das einzige Schloss aus der Zeit des Großen Kurfürsten, das in der Landschaft um Potsdam noch steht.'],
    ['King Frederick I gave splendid parties here. In 1709 he received Augustus the Strong of Saxony and Frederick IV of Denmark at Caputh for the meeting of the three kings. Around 1720 his son Frederick William I had the summer dining room lined with about 7,500 tiles from the Netherlands.','König Friedrich I. feierte hier glanzvolle Feste. 1709 empfing er in Caputh August den Starken von Sachsen und Friedrich IV. von Dänemark zum Dreikönigstreffen. Um 1720 ließ sein Sohn Friedrich Wilhelm I. den Sommerspeisesaal mit etwa 7500 Fliesen aus den Niederlanden auskleiden.'],
    ['Later the palace was leased and in the end sold to the von Thümen family, who had the garden landscaped from 1820 after ideas of Lenné. From 1947 it was a vocational school. It has been open as a museum since 1999.','Später wurde das Schloss verpachtet und schließlich an die Familie von Thümen verkauft, die den Garten ab 1820 nach Ideen von Lenné zum Landschaftspark umgestalten ließ. Ab 1947 war es Berufsschule. Seit 1999 ist es als Museum geöffnet.']],
  sources:[['Prussian Palaces and Gardens Foundation: Caputh Palace (German)','https://www.spsg.de/schloesser-gaerten/objekt/schloss-caputh'],['Prussian Palaces and Gardens Foundation: Caputh Park','https://www.spsg.de/en/palaces-gardens/object/caputh-park'],['Prussian Palaces and Gardens Foundation: Caputh House and Park','https://www.spsg.de/en/press-photo-film/press-material-palaces-gardens-foundation/brandenburg/press-material-caputh-palace-and-park']]
})
