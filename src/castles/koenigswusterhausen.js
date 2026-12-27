import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {GLASS,IRON,LEAVES,PLAIN,PLASTER,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs; outline, roofs and tower after the surface model of Brandenburg. The lodge has axes of its own:
// v away from the entrance front, u east along it, the valley between its two roofs at 0. Heights are metres over 30: the ground lies at 6.2.
const WHITE='#efebe1',PINK='#cf9079',TILE='#9c5a48',GREY='#dcdedd',SLATES='#4a4f59',H0=6.2,E=14.5,W0=-14.2,N0=-9.6,S0=9.8,EAVE=18.5
const C=.9806,S=-.1961,L=(u,v)=>[-.3+u*C+v*S,-u*S+v*C],own=(x,z)=>[(x+.3)*C-z*S,(x+.3)*S+z*C],box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
/** A face of the lodge: looking n, s, e or w, from a to b, at c on the other axis. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
/** The section of a roof from its ridge, [distance, height], to the valley or over the wall at d metres. */
const slope=(d,over=.45)=>[[0,26.2],[4,22.25],[6,20.15],...d?[[d,18.75],[d+over,18.42]]:[[7,19.35]]]
/** Paths and yard as rings of places in the aerial picture, ten dots to the metre. */
const map=ring=>ring.map(([a,b])=>[a/10-75,b/10-110])
const YARD=map([[600,915],[690,900],[780,850],[798,790],[803,640],[806,560],[935,560],[905,645],[1000,658],[1150,702],[1240,735],[1240,748],[1150,725],[1000,677],[895,655],[865,720],[860,820],[1075,860],[1070,960],[1045,1120],[1130,1135],[1190,1165],[1290,1160],[1265,1290],[1235,1420],[1215,1505],[1130,1505],[1165,1350],[1185,1190],[1035,1160],[1000,1250],[990,1330],[930,1365],[640,1310],[440,1280],[480,1240],[560,1200],[500,1130],[510,1000]])
const DRIVE=map([[806,562],[806,60],[960,60],[970,130],[1060,185],[1000,380],[937,562],[905,562],[905,530],[940,500],[990,370],[995,300],[960,250],[900,238],[850,250],[828,300],[830,480],[860,525],[903,531],[903,562]])

function more(k,ground,p,data){
  const near=(u,v)=>u>-24&&u<30&&v>-52&&v<34
  data.around.trees=data.around.trees.filter(([x,z])=>!near(...own(x,z)))
  pave(data,YARD);pave(data,DRIVE)
  const m=carpenter(k,{stone:'#cfc8b8',trim:PINK,roof:TILE}),{loose,block,arch}=m
  const {u,item,wall,roof,some}=scrollwork(k,m,ground,{wall:WHITE,trim:PINK,tile:TILE,pale:['#aeb2b3']})
  const pink=(f,a,b,y0,y1,o=.05)=>block(f,a,b,y0,y1,o)
  /** A window: rough pink frame, grey wooden frame, small panes with a cross. w and h are the opening. */
  const win=(f,c,y,w=1.6,h=2.15,bars=[4,6],cross=true)=>{
    loose(PINK,PLASTER,()=>{for(const s of [-1,1])pink(f,c+s*(w/2+.17)-.17,c+s*(w/2+.17)+.17,y-.32,y+h+.32);pink(f,c-w/2,c+w/2,y+h,y+h+.32);pink(f,c-w/2,c+w/2,y-.32,y)})
    loose(GREY,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2-.05)-.08,c+s*(w/2-.05)+.08,y,y+h,.07,-.2);block(f,c-w/2-.1,c+w/2+.1,y+h-.1,y+h+.08,.12,-.2);block(f,c-w/2-.1,c+w/2+.1,y-.08,y+.08,.12,-.2);block(f,c-.07,c+.07,y,y+h,-.04,-.24);if(cross)block(f,c-w/2,c+w/2,y+h*.5-.06,y+h*.5+.06,-.04,-.24)})
    return some(f,[[c,y,w,h]],{bars:[...bars,GREY],ink:'#aeb2b3',frame:0,deep:.26})}
  /** An oval window high in a gable. */
  const oval=(f,c,y)=>{const q=(a,r,o)=>spot(f,c+Math.cos(a)*.42*r,o,y+Math.sin(a)*.62*r),n=16,e=i=>i/n*Math.PI*2;loose(PINK,PLASTER,()=>{for(let i=0;i<n;i++){k.quad(q(e(i),1.45,.05),q(e(i+1),1.45,.05),q(e(i+1),1,.05),q(e(i),1,.05));k.quad(q(e(i+1),1.45,.05),q(e(i),1.45,.05),q(e(i),1.45,0),q(e(i+1),1.45,0))}});loose('#4a5057',GLASS,()=>k.polygon(Array.from({length:n},(_,i)=>q(e(i),1,.02))));loose(GREY,PLAIN,()=>{for(const s of [-.15,.15])block(f,c+s-.02,c+s+.02,y-.55,y+.55,.05);for(const s of [-.3,0,.3])block(f,c-.37,c+.37,y+s-.02,y+s+.02,.05)})}
  /** Corner stones, long and short by turns. */
  const quoins=(f,ends=[0,1],y1=17.85)=>loose(PINK,PLASTER,()=>{for(const e of ends)for(let y=H0-.1,i=0;y<y1-.2;y+=.61,i++){const w=i%2?.7:.42,h=Math.min(y+.58,y1);e?block(f,f.long-w,f.long+.05,y,h,.05):block(f,-.05,w,y,h,.05)}})
  /** The main cornice with its course of tiles. */
  const cornice=(f,tiles=false,y=17.85)=>{loose(PINK,PLASTER,()=>{block(f,-.06,f.long+.06,y,y+.3,.1);block(f,-.14,f.long+.14,y+.3,y+(tiles?.5:.62),.24)});if(tiles)loose('#7c4536',TILES,()=>block(f,-.2,f.long+.2,y+.5,y+.66,.34))}
  const pipe=(f,c,y1=17.8)=>loose('#33302f',IRON,()=>{const [x,z]=f.at(c,.14);k.cone(x,z,.07,.07,H0-.2,y1,6)})
  const ledge=(a,b)=>loose('#8a4433',TILES,()=>k.beam(a,b,.3,.16))

  item(['Hunting lodge','Jagdschloss'],['Two houses side by side under steep roofs, mostly from the 16th century.','Zwei Häuser nebeneinander unter steilen Dächern, im Wesentlichen aus dem 16. Jahrhundert.'],lodge)
  item(['Stair tower','Treppenturm'],['Inside, a wooden spiral staircase climbs to the upper floors.','Innen führt eine hölzerne Wendeltreppe in die oberen Geschosse.'],tower)
  item(['Bay on the west side','Anbau an der Westseite'],['A narrow addition with a hipped roof of its own.','Ein schmaler Anbau mit eigenem Walmdach.'],bay)

  function lodge(){
    const N=W('n',W0,E,N0),R=W('s',W0,E,S0),X=W('e',N0,S0,E),Y=W('w',-2.6,S0,W0),n=q=>N.of(q),s=q=>R.of(q),rows=(f,up,down,low)=>[...up.flatMap(c=>win(f,c,14.2)),...down.flatMap(c=>win(f,c,9.15)),...low.flatMap(c=>win(f,c,6.75,1,.72,[4,1],false))]
    wall(N,EAVE,rows(N,[11.1,7.6,-3,-6.75,-10.4].map(n),[9.6,-3,-7.3].map(n),[n(-5.8)]));wall(X,EAVE,rows(X,[-4.9,.4,4.7].map(X.of),[-2.5,4.8].map(X.of),[X.of(-2.4)]))
    wall(R,EAVE,rows(R,[-10.6,-7,-3.4,3.4,7,10.6].map(s),[-9,-4.8,4.8,9].map(s),[s(-7),s(7)]));wall(Y,EAVE,rows(Y,[.2,3.6,7].map(Y.of),[1.6,6].map(Y.of),[]));wall(W('w',N0,-2.6,W0),EAVE)
    for(const f of [N,R,X]){quoins(f);cornice(f,f!==X)}quoins(Y,[1]);cornice(Y)
    // The four gables: windows, a string course, a pink border under the tiles and a scrolled block on top.
    for(const f of [N,R])for(const r of [-7,7]){
      const c=f.of(r),side=r<0?W0:E,far=Math.abs(side-r),hid=f===N&&r>0,sides=[-1,1].map(t=>[t,slope(t*(f.of(side)-c)>0?far:0).slice(1).filter(q=>q[0]<=Math.max(far,7)&&q[1]>18.5)])
      const [l,q]=sides.map(([t,e])=>e.map(([d,y])=>[c+t*d,y-.1])),ring=[[l.at(-1)[0],EAVE-.1],[q.at(-1)[0],EAVE-.1],...q.reverse(),[c+.75,25.4],[c-.75,25.4],...l]
      const g=hid?[[c+(f.of(8.2)-f.of(7)),19.25]]:[[c-1.27,19.25],[c+1.27,19.25]]
      u({ink:WHITE,kind:PLASTER},()=>front(k,f,ring,[...g.flatMap(([q,y])=>win(f,q,y,1.35,1.65,[4,4])),...win(f,c,22.75,1.35,1.6,[4,4])]))
      for(const t of hid?[f.of(11.6)-c]:[-4.2,4.2])oval(f,c+t,19.95)
      loose(PINK,PLASTER,()=>{block(f,c-3.95,c+3.95,21.85,22.02,.08);block(f,c-4.05,c+4.05,22.02,22.14,.2);for(const [t,e] of sides){let o=[.7,25.45];for(const [d,y] of e){const v=[d,y-.3];k.beam(spot(f,c+t*o[0],.02,o[1]),spot(f,c+t*v[0],.02,v[1]),.16,.36);o=v}}})
      loose('#7c4536',TILES,()=>{block(f,c-4.1,c+4.1,22.14,22.22,.26);for(const [t,e] of sides){let o=[.85,25.6];for(const [d,y] of e){const v=[d,y+.02];k.beam(spot(f,c+t*o[0],-.02,o[1]),spot(f,c+t*v[0],-.02,v[1]),.5,.13);o=v}}})
      u({ink:PINK,kind:PLASTER,loose:'roof'},()=>{const b=(w,y0,y1,t=.3)=>k.solid([f.at(c-w,.1),f.at(c+w,.1),f.at(c+w,-t*2),f.at(c-w,-t*2)],y0,y1);b(.72,25.3,25.85);b(.8,25.85,25.97,.34);b(.66,25.97,26.4,.26);b(.78,26.4,26.72,.3);b(.42,26.72,27.02,.22);b(.24,27.02,27.3,.18)})
      loose(PINK,PLASTER,()=>{const [x,z]=f.at(c,-.25);k.cone(x,z,.28,.1,27.3,27.5,8);k.cone(x,z,.13,.02,27.5,27.95,8);for(const t of [-.62,.62]){const [x,z]=f.at(c+t,-.25);k.cone(x,z,.16,.05,26.72,27,6)}})
    }
    // Two long roofs and the short one across the valley.
    for(const r of [-7,7])for(const t of [-1,1]){const e=slope(t*r<0?0:Math.abs((r<0?W0:E)-r));for(let i=1;i<e.length;i++){const [a,ya]=e[i-1],[b,yb]=e[i],q=[at(r+t*b,S0-.1,yb),at(r+t*b,N0+.1,yb),at(r+t*a,N0+.1,ya),at(r+t*a,S0-.1,ya)];roof([t<0?q.reverse().map((_,j,l)=>l[j]):q])}}
    const g=[at(-5.35,0,24.55),at(5.35,0,24.55)];roof([[at(0,-8,19.35),g[0],g[1]],[at(0,7.6,19.35),g[1],g[0]]].map(up3));for(const r of [-7,7])ledge(at(r,N0+.7,26.22),at(r,S0-.7,26.22));ledge(...g)
    const stack=(a,b,y0,y1,w=.42,ink='#b8a490')=>{u({ink,kind:PLASTER,loose:'roof'},()=>k.solid(box(a-w,a+w,b-w,b+w).reverse(),y0,y1));loose('#5d5550',PLAIN,()=>k.solid(box(a-w*1.15,a+w*1.15,b-w*1.15,b+w*1.15).reverse(),y1,y1+.12))};stack(-.55,-2.1,22.5,26.5);stack(6,7.1,24.5,27,.35,'#6d625c')
    pipe(N,n(-.25),18.4);pipe(X,.35)
  }
  function up3([a,b,c]){const n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);return n>0?[a,b,c]:[a,c,b]}

  function bay(){
    const u0=-15.65,a=-9.2,b=-2.6,N=W('n',u0,W0,a),X=W('w',a,b,u0),R=W('s',u0,W0,b);wall(N,EAVE,[...win(N,.66,14.1,.6,1.6,[2,4]),...win(N,.66,9.15,.6,1.7,[2,4])]);wall(X,EAVE,[2,4.7].flatMap(c=>[...win(X,c,14.2,1.2,1.75),...win(X,c,9.15,1.2,1.8)]));wall(R,EAVE);quoins(N,[1]);quoins(X);for(const f of [N,X,R])cornice(f)
    const y=18.42,t=21.6,m=-5.9,r0=at(-13.1,m,t),r1=at(-11.3,m,t),q=[at(u0-.4,a-.3,y),at(W0+.3,a-.3,y),at(W0+.3,b+.4,y),at(u0-.4,b+.4,y)];roof([[q[0],q[1],r1],[q[0],r1,r0],[q[3],q[0],r0],[q[2],q[3],r0],[q[2],r0,r1]].map(up3));ledge(q[0],r0);ledge(q[3],r0);ledge(r0,r1);pipe(N,N.long-.12)
  }

  function tower(){
    const cu=3.05,cv=-11.05,T=(a,r)=>L(cu+Math.sin(a*Math.PI/180)*r,cv-Math.cos(a*Math.PI/180)*r),ring=(r,n,a0=0)=>Array.from({length:n},(_,i)=>T(a0-i*360/n,r)),R=2.95
    const flat=(a,w,r=R)=>{const [x,z]=T(a,r),s=Math.PI*a/180,d=q=>L(cu+Math.sin(s)*r+Math.cos(s)*q,cv-Math.cos(s)*r+Math.sin(s)*q);return F(d(w),d(-w))}
    u({ink:WHITE,kind:PLASTER},()=>k.solid(ring(R,30),4.8,18))
    for(const [r0,r1,y0,y1] of [[3.05,3.05,17.75,17.98],[3.2,3.2,17.98,18.2]])loose(PINK,PLASTER,()=>k.solid(ring(r0,30),y0,y1))
    loose(TILE,TILES,()=>{const n=30;for(let i=0;i<n;i++){const a=i*12,b=a+12,q=(d,r,y)=>{const [x,z]=T(d,r);return [x,y,z]};k.quad(q(b,3.4,18.2),q(a,3.4,18.2),q(a,3,18.62),q(b,3,18.62));k.quad(q(a,3.4,18.2),q(b,3.4,18.2),q(b,3,18.2),q(a,3,18.2))}})
    // Two windows of the stairs, slanting with the steps.
    for(const [a,y] of [[-9,15.4],[-7,11.8]]){const f=flat(a,1),q=(c,o,v)=>spot(f,1+c,o,y+v-c*.14),slab=(ink,kind,c0,c1,v0,v1,o)=>loose(ink,kind,()=>{const r=[[c0,v0],[c1,v0],[c1,v1],[c0,v1]].map(([c,v])=>[c,v]);k.quad(...r.map(([c,v])=>q(c,o,v)));for(let i=0;i<4;i++){const [s,e]=[r[i],r[(i+1)%4]];k.quad(q(s[0],-.2,s[1]),q(e[0],-.2,e[1]),q(e[0],o,e[1]),q(s[0],o,s[1]))}})
      slab(PINK,PLASTER,-.7,.7,-.25,1.5,.07);slab(GREY,PLAIN,-.52,.52,-.06,1.3,.12);for(const s of [-1,1])for(const t of [0,1])slab('#3b4148',GLASS,s>0?.07:-.42,s>0?.42:-.07,t*.62+.06,t*.62+.56,.14);for(const s of [-.245,.245])slab(GREY,PLAIN,s-.015,s+.015,.06,1.18,.16)}
    // The eight-sided room above, a window in every free side.
    const O=3.12;for(let i=0;i<8;i++){const f=F(T(i*45+45,O),T(i*45,O)),free=i!==3&&i!==4;u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[0,18],[f.long,18],[f.long,23.2],[0,23.2]],free?win(f,f.long/2,19.35,1,1.7,[4,6]):[]))}
    for(const [r,y0,y1] of [[3.24,23,23.2],[3.4,23.2,23.42]])loose(PINK,PLASTER,()=>k.solid(ring(r,8),y0,y1))
    const D=[[3.62,23.38],[2.95,23.62],[2.5,23.95],[2.36,24.35],[2.36,24.9],[2.18,25.45],[1.82,25.95],[1.3,26.38],[.78,26.72],[.42,27.1],[.22,27.6],[.13,28.1]]
    u({ink:SLATES,kind:SLATE,loose:'roof'},()=>{for(let j=1;j<D.length;j++)for(let i=0;i<8;i++){const q=(a,[r,y])=>{const [x,z]=T(a*45,r);return [x,y,z]};k.quad(q(i+1,D[j-1]),q(i,D[j-1]),q(i,D[j]),q(i+1,D[j]))}})
    loose('#33373f',PLAIN,()=>{for(let j=2;j<9;j++)for(let i=0;i<8;i++){const q=([r,y])=>{const [x,z]=T(i*45,r);return [x,y,z]};k.beam(q(D[j-1]),q(D[j]),.09,.05)}k.solid(ring(3.6,8),23.34,23.4)})
    u({ink:'#33373f',kind:IRON,loose:'roof'},()=>{const [x,z]=L(cu,cv);k.cone(x,z,.13,.08,28.05,28.7,8);k.cone(x,z,.08,.17,28.7,28.85,8);k.cone(x,z,.17,.06,28.85,29,8);k.cone(x,z,.06,.015,29,30.4,6)})
    porch()
  }

  function porch(){
    const c=2.65,v=-15.35,w=1.8,G=W('n',c-w,c+w,v),y=9.55;wall(G,y,[[G.at(w),H0+.1,'segment',1.75,2.75,.5,'door']]);for(const d of ['e','w']){const f=W(d,v,-13,c+(d==='e'?w:-w));wall(f,y,some(f,[[f.of(-14.55),7.6,.35,.6]],{frame:.08,ink:PINK,bars:[1,2]}));loose(PINK,PLASTER,()=>block(f,0,f.long,y-.42,y-.2,.08));loose(GREY,PLAIN,()=>block(f,0,f.long,y-.2,y,.18))}
    loose(PINK,PLASTER,()=>{block(G,-.05,w*2+.05,y-.42,y-.2,.08);for(const e of [0,1])for(let i=0,q=H0-.05;q<y-.6;q+=.4,i++){const l=i%2?.46:.3;e?block(G,w*2-l,w*2+.05,q,q+.38,.05):block(G,-.05,l,q,q+.38,.05)}})
    loose(GREY,PLAIN,()=>{block(G,-.18,w*2+.18,y-.2,y,.18);k.polygon([spot(G,0,.02,y),spot(G,w*2,.02,y),spot(G,w,.02,y+1.05)]);for(const s of [0,1])k.beam(spot(G,s?w*2+.2:-.2,.12,y+.05),spot(G,w,.12,y+1.24),.3,.16)});loose('#b9bdbb',WOOD,()=>{for(let q=.3;q<w*2-.2;q+=.3){const h=1.05*(1-Math.abs(q-w)/w);if(h>.12)block(G,q-.02,q+.02,y,y+h-.05,.05)}})
    const q=(a,b,h)=>at(c+a,b,h),o=w+.28,l=y+.06,t=y+1.34;roof([[q(-o,v-.3,l),q(-o,-12.9,l),q(0,-12.9,t),q(0,v-.3,t)],[q(o,-12.9,l),q(o,v-.3,l),q(0,v-.3,t),q(0,-12.9,t)]],'#747a7c')
    loose('#2f211c',WOOD,()=>{block(G,w-.03,w+.03,H0+.1,8.8,-.36);for(const s of [-1,1])for(let i=0;i<6;i++)k.beam(spot(G,w+s*.08,-.4,6.5+i*.4),spot(G,w+s*.78,-.4,6.85+i*.4),.05,.05)});loose('#b9b0a0',PLAIN,()=>block(G,w-1.3,w+1.3,H0-.3,H0+.1,.45,-.4))
  }

  // The rose beds north of the lodge.
  const beds=data.around.areas.filter(a=>a[0]===3);data.around.areas=data.around.areas.filter(a=>a[0]!==3)
  for(const [,[ring]] of beds){const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),inside=(x,z)=>ring.reduce((c,[a,b],i)=>{const [e,g]=ring[(i+1)%ring.length];return b>z!==g>z&&x<(e-a)*(z-b)/(g-b)+a?!c:c},false);let i=0
    for(let x=Math.min(...xs)+.5;x<Math.max(...xs);x+=1.1)for(let z=Math.min(...zs)+.5;z<Math.max(...zs);z+=1.1,i++){if(!inside(x,z)||i>400)continue;const t=i*2.4,a=x+Math.cos(t)*.25,b=z+Math.sin(t)*.25,y=ground(a,b);loose('#4f6a38',LEAVES,()=>k.cone(a,b,.42,.3,y-.1,y+.6,6));loose(['#b3283f','#cf5a6d','#7d6aa8'][i%3],LEAVES,()=>{for(let j=0;j<4;j++)k.cone(a+Math.cos(t+j*1.6)*.24,b+Math.sin(t+j*1.6)*.24,.06,.11,y+.52+j*.05,y+.68+j*.05,5)})}}
  // Young lime trees around the lodge, older ones towards the street.
  for(const [a,b,h] of [[947,955,5.5],[655,890,5],[922,1260,6]]){const [q]=map([[a,b]]);p.tree(...q,{kind:'round',h,ink:'#57703c'})}
  for(const [a,b,h] of [[380,680,14],[430,720,13],[520,770,10],[500,890,12],[345,890,13],[340,960,14],[360,1050,14],[450,1000,12],[455,1090,11],[440,1220,11],[540,1190,8],[640,650,8],[520,650,8]]){const [q]=map([[a,b]]);p.tree(...q,{kind:'round',h,ink:'#506a38'})}
}

const COURT=['#eee3bd',PLASTER],HOUSE=['Cavalier House','Kavalierhaus'],note=['One of the two houses for the king’s guests that frame the courtyard. They were built from 1703 to 1706 with older walls inside.','Eines der beiden Häuser für die Gäste des Königs, die den Hof rahmen. Sie entstanden von 1703 bis 1706 unter Verwendung älterer Mauern.']
export const castle=surveyed({
  id:'koenigswusterhausen',name:['Königs Wusterhausen Hunting Lodge','Schloss Königs Wusterhausen'],place:['Germany','Deutschland'],spot:[13.62508,52.29828],zero:30,survey:250,reach:250,park:150,office:'bb',more,
  clear:(x,z)=>{const [u,v]=own(x,z);return u>-26&&u<32&&v>-54&&v<34},
  sun:[308,30],
  look:{loose:true,wall:['#e6dcc6',PLASTER],roof:['#9c5a48',TILES],parts:[[-11,-70,{wall:COURT,name:HOUSE,text:note}],[41,-75,{wall:COURT,name:HOUSE,text:note}]],openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const q=b.foot[0].map(o=>own(...o)),n=q.length,u=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(u>-17&&u<17&&v>-16&&v<12)b.skip=true}return []}},
  home:[at(0,-8,14),18,8,46],mini:{view:[at(0,0,14),22,20,60],foot:6},table:[...L(0,-14),48,10],
  about:['Outline, roofs, tower and ground come from the official 3D survey and surface model of Brandenburg, the yard and the paths from its aerial picture. The entrance front with its gables, tower and porch is drawn by hand after a straight photograph by the palace foundation in which every window was measured, the east side after two more. No free photographs were found of the south and west sides: windows there are estimates. The cavalier houses are measured, but their windows are added by rule. Trees along the street are placed after the aerial picture. The rooms are not shown.','Umriss, Dächer, Turm und Gelände stammen aus der amtlichen 3D-Vermessung und dem Oberflächenmodell von Brandenburg, Hof und Wege aus dem Luftbild. Die Eingangsseite mit Giebeln, Turm und Portal ist von Hand nach einer geraden Fotografie der Schlösserstiftung gezeichnet, in der jedes Fenster gemessen wurde, die Ostseite nach zwei weiteren. Von der Süd- und der Westseite fanden sich keine freien Fotografien: Fenster dort sind geschätzt. Die Kavalierhäuser sind vermessen, ihre Fenster aber nach Regeln ergänzt. Die Bäume an der Straße stehen nach dem Luftbild. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The hunting lodge with its tower, the cavalier houses and the garden.','Das Jagdschloss mit Turm, Kavalierhäusern und Garten.']]],
  sights:[[['Entrance front','Eingangsseite'],at(0,-9,14),14,3,44],[['Porch and tower','Portal und Turm'],at(2.7,-14,11),24,3,20],[['Gable','Giebel'],at(-7,-9,22),20,4,17],[['Dome of the tower','Turmhaube'],at(3,-11,25),24,12,18],[['East side','Ostseite'],at(8,-2,14),66,8,42],[['Roofs','Dächer'],at(0,0,20),200,34,42],[['Courtyard','Schlosshof'],at(3,-14,10),12,14,82],[['From above','Von oben'],at(0,-20,6),25,42,120]],
  story:[['The lodge grew out of a moated castle that was first mentioned in 1320. From 1475 it belonged to the Schenk family of Landsberg for almost 200 years. The building with its two steep roofs dates mostly from the 16th century. The moat is dry today and can still be seen as a grassy hollow.','Das Schloss ging aus einer Wasserburg hervor, die 1320 erstmals erwähnt wurde. Ab 1475 gehörte sie fast 200 Jahre den Schenken von Landsberg. Der Bau mit seinen zwei steilen Dächern stammt im Wesentlichen aus dem 16. Jahrhundert. Der Graben ist heute trocken und als grasbewachsene Senke noch zu sehen.'],
    ['At Christmas 1698 the elector Frederick III gave Wusterhausen to his ten-year-old son Frederick William. Here the later Soldier King tried out how to run an estate thriftily and set up his first troop of tall soldiers, the “Lange Kerls”. Around 1717 the place was given the name Königs Wusterhausen.','Weihnachten 1698 schenkte Kurfürst Friedrich III. Wusterhausen seinem zehnjährigen Sohn Friedrich Wilhelm. Hier erprobte der spätere Soldatenkönig die sparsame Verwaltung eines Gutes und stellte seine erste Truppe großer Soldaten auf, die „Langen Kerls“. Um 1717 erhielt der Ort den Namen Königs Wusterhausen.'],
    ['As king he spent every autumn here with his wife Sophie Dorothea and their many children, among them the later Frederick the Great. By day he hunted, in the evening he gathered his Tobacco Club to smoke, drink beer and talk politics.','Als König verbrachte er hier jeden Herbst mit seiner Frau Sophie Dorothea und den vielen Kindern, darunter der spätere Friedrich der Große. Tagsüber ging er auf die Jagd, abends versammelte er sein Tabakskollegium zu Pfeife, Bier und Politik.'],
    ['After his death in 1740 the lodge was little used. William I revived the court hunts, and the last took place in 1913. Later the building was a museum, a base of Soviet intelligence and the seat of the district council. Restored over almost ten years, it reopened in 2000 and shows about 40 pictures painted by the king himself.','Nach seinem Tod 1740 wurde das Schloss wenig genutzt. Wilhelm I. belebte die Hofjagden neu, die letzte fand 1913 statt. Später war der Bau Museum, Stützpunkt des sowjetischen Geheimdienstes und Sitz des Rates des Kreises. Nach fast zehn Jahren Restaurierung öffnete er 2000 wieder und zeigt etwa 40 Bilder, die der König selbst gemalt hat.']],
  sources:[['Prussian Palaces and Gardens Foundation: Königs Wusterhausen Hunting Lodge','https://www.spsg.de/en/palaces-gardens/object/koenigs-wusterhausen-hunting-lodge-garden'],['Prussian Palaces and Gardens Foundation: Königs Wusterhausen, history','https://www.spsg.de/en/press-photo-film/press-material-palaces-gardens-foundation/brandenburg/press-material-koenigs-wusterhausen-hunting-lodge'],['berlin.de: Königs Wusterhausen (German)','https://www.berlin.de/tourismus/brandenburg/1160428-1098592-k%C3%B6nigswusterhausen.html'],['Castleholic: Schloss Königs Wusterhausen','https://www.castleholic.com/2020/04/schloss-konigs-wusterhausen.html'],['The Cavalier Houses of Königs Wusterhausen (German)','https://www.schloss-koenigs-wusterhausen.de/?n=65']]
})
